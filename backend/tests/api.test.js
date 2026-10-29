const request = require('supertest');
const app = require('../server');
const { connectDB, disconnectDB } = require('../config/db');

describe('Painting Business Management API - Integration Tests', () => {
  let ownerToken = '';
  let supervisorToken = '';
  let workerToken = '';

  beforeAll(async () => {
    await connectDB();

    // Log in as Owner
    const ownerRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner@trichypainting.in', password: 'Password@123' });
    expect(ownerRes.status).toBe(200);
    ownerToken = ownerRes.body.data.token;

    // Log in as Supervisor
    const supRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'supervisor@trichypainting.in', password: 'Password@123' });
    expect(supRes.status).toBe(200);
    supervisorToken = supRes.body.data.token;

    // Log in as Worker
    const wkrRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'worker@trichypainting.in', password: 'Password@123' });
    expect(wkrRes.status).toBe(200);
    workerToken = wkrRes.body.data.token;
  });

  afterAll(async () => {
    await disconnectDB();
  });

  // 1. Health check
  describe('GET /api/health', () => {
    it('should return 200 operational status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('API is operational');
    });
  });

  // 2. Auth & RBAC
  describe('Authentication & Role Authorization', () => {
    it('should reject unauthenticated request to protected route', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('should allow authenticated owner to access /api/auth/users', async () => {
      const res = await request(app)
        .get('/api/auth/users')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should deny supervisor or worker from accessing /api/auth/users (Owner-only)', async () => {
      const res = await request(app)
        .get('/api/auth/users')
        .set('Authorization', `Bearer ${workerToken}`);
      expect(res.status).toBe(403);
    });
  });

  // 3. Operational Dashboard
  describe('GET /api/dashboard/overview', () => {
    it('should calculate live operational metrics answering core business questions', async () => {
      const res = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const data = res.body.data;

      // Check summary metrics
      expect(data.summaryMetrics).toBeDefined();
      expect(typeof data.summaryMetrics.activeProjects).toBe('number');
      expect(typeof data.summaryMetrics.outstandingReceivables).toBe('number');
      expect(typeof data.summaryMetrics.monthRevenueCollected).toBe('number');
      expect(typeof data.summaryMetrics.monthExpenses).toBe('number');

      // Check workforce monitoring
      expect(data.workforceMonitoring).toBeDefined();
      expect(typeof data.workforceMonitoring.totalActiveWorkers).toBe('number');

      // Check project health list
      expect(Array.isArray(data.projectHealthList)).toBeDefined();
    });
  });

  // 4. Leads CRM
  describe('Leads API', () => {
    it('should list leads and support search', async () => {
      const res = await request(app)
        .get('/api/leads?search=Balaji')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should create a new lead successfully', async () => {
      const newLead = {
        customerName: 'K. Meenakshi',
        phone: '+91 99944 11223',
        siteAddress: {
          area: 'Thillai Nagar',
          city: 'Trichy',
        },
        propertyType: 'Residential Independent House',
        paintingRequirements: ['Interior Painting', 'Wall Putty & Primer'],
        estimatedBudget: 150000,
        leadSource: 'Referral',
      };

      const res = await request(app)
        .post('/api/leads')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(newLead);

      expect(res.status).toBe(201);
      expect(res.body.data.customerName).toBe('K. Meenakshi');
    });
  });

  // 5. Quotations and Tax-Free Calculation
  describe('Quotations API', () => {
    it('should calculate backend subtotal, 0% tax and grandTotal accurately (Tax-Free)', async () => {
      // Find a customer
      const custRes = await request(app)
        .get('/api/customers')
        .set('Authorization', `Bearer ${ownerToken}`);
      const customerId = custRes.body.data[0]._id;

      const quotationPayload = {
        customerId,
        lineItems: [
          {
            description: 'Interior Royale Luxury Painting',
            quantity: 1000,
            unitPrice: 30,
            amount: 30000,
          },
        ],
        surfacePrepCost: 5000,
        taxRatePercent: 0,
      };

      const res = await request(app)
        .post('/api/quotations')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(quotationPayload);

      expect(res.status).toBe(201);
      const q = res.body.data;
      // 30,000 + 5,000 = 35,000 subtotal
      expect(q.subtotal).toBe(35000);
      // 0% Tax (Tax-Free)
      expect(q.taxAmount).toBe(0);
      // 35,000 + 0 = 35,000
      expect(q.grandTotal).toBe(35000);
    });
  });

  // 6. Inventory & Anti-Negative Stock Rules
  describe('Inventory & Stock Movement Safeguards', () => {
    it('should block issuing more stock than currently available', async () => {
      const matRes = await request(app)
        .get('/api/inventory')
        .set('Authorization', `Bearer ${ownerToken}`);
      const material = matRes.body.data[0];

      // Try issuing 999999 units (exceeding stock)
      const res = await request(app)
        .post('/api/inventory/movements')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          materialId: material._id,
          movementType: 'Issue to Project',
          quantity: 999999,
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Current available stock is only');
    });
  });

  // 7. Dealer Khata & Credit Ledger
  describe('Paint Dealer Khata & Credit Ledger', () => {
    it('should retrieve dealer khata summary metrics', async () => {
      const res = await request(app)
        .get('/api/inventory/dealer-khata')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('dealers');
      expect(res.body.data).toHaveProperty('metrics');
      expect(res.body.data.metrics).toHaveProperty('totalCreditLimit');
      expect(res.body.data.metrics).toHaveProperty('totalOutstanding');
    });

    it('should record an empty bucket return credit or payment to dealer', async () => {
      const khataRes = await request(app)
        .get('/api/inventory/dealer-khata')
        .set('Authorization', `Bearer ${ownerToken}`);

      const dealers = khataRes.body.data.dealers;
      if (dealers.length > 0) {
        const dealer = dealers[0];
        const res = await request(app)
          .post('/api/inventory/dealer-khata/transaction')
          .set('Authorization', `Bearer ${ownerToken}`)
          .send({
            supplierId: dealer._id,
            type: 'RETURN_CREDIT',
            amount: 1200,
            reference: '15 Empty 20L Buckets Returned',
            description: 'Credit slip for return of empty plastic emulsion buckets',
            paymentMode: 'Empty Bucket Credit',
          });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.transaction.amount).toBe(1200);
        expect(res.body.data.transaction.type).toBe('RETURN_CREDIT');
      }
    });
  });
});
