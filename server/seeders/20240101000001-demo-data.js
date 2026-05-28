const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    // ─── Users ────────────────────────────────────────────────────────────────
    const adminPass = await bcrypt.hash('admin123', 12);
    const agentPass = await bcrypt.hash('agent123', 12);

    await queryInterface.bulkInsert('users', [
      { name: 'Admin User', email: 'admin@realestate.com', password: adminPass, role: 'Admin', created_at: new Date(), updated_at: new Date() },
      { name: 'Rajesh Kumar', email: 'rajesh@realestate.com', password: agentPass, role: 'Agent', created_at: new Date(), updated_at: new Date() },
    ], {});

    // ─── Agents ───────────────────────────────────────────────────────────────
    await queryInterface.bulkInsert('agents', [
      { name: 'Priya Sharma', email: 'priya@realestate.com', phone: '9876543210', created_at: new Date(), updated_at: new Date() },
      { name: 'Ravi Mehta', email: 'ravi@realestate.com', phone: '9876543211', created_at: new Date(), updated_at: new Date() },
      { name: 'Sneha Patel', email: 'sneha@realestate.com', phone: '9876543212', created_at: new Date(), updated_at: new Date() },
    ], {});

    // ─── Leads ────────────────────────────────────────────────────────────────
    await queryInterface.bulkInsert('leads', [
      { full_name: 'Arjun Reddy', phone: '9111222333', email: 'arjun@email.com', budget: 15000000, interested_property: 'Villa Plot - Sector 12', urgency: 'High', questions_asked: 8, site_visit_interest: true, returning_customer: true, score: 135, category: 'Hot', status: 'Follow Up', assigned_agent_id: 1, notes: 'Very interested, has funding ready', created_at: new Date(), updated_at: new Date() },
      { full_name: 'Meera Nair', phone: '9222333444', email: 'meera@email.com', budget: 7500000, interested_property: 'Residential Plot - Block B', urgency: 'High', questions_asked: 6, site_visit_interest: true, returning_customer: false, score: 100, category: 'Hot', status: 'Contacted', assigned_agent_id: 2, notes: 'Needs financing options', created_at: new Date(), updated_at: new Date() },
      { full_name: 'Suresh Gupta', phone: '9333444555', email: 'suresh@email.com', budget: 5000000, interested_property: 'Commercial Plot', urgency: 'Medium', questions_asked: 4, site_visit_interest: true, returning_customer: false, score: 55, category: 'Warm', status: 'New', assigned_agent_id: 1, notes: null, created_at: new Date(), updated_at: new Date() },
      { full_name: 'Kavya Rao', phone: '9444555666', email: 'kavya@email.com', budget: 3000000, interested_property: 'Plot - Green Valley', urgency: 'Low', questions_asked: 2, site_visit_interest: false, returning_customer: false, score: 0, category: 'Cold', status: 'New', assigned_agent_id: null, notes: null, created_at: new Date(), updated_at: new Date() },
      { full_name: 'Vikram Singh', phone: '9555666777', email: 'vikram@email.com', budget: 12000000, interested_property: 'Premium Villa Plot', urgency: 'High', questions_asked: 7, site_visit_interest: true, returning_customer: true, score: 135, category: 'Hot', status: 'Converted', assigned_agent_id: 3, notes: 'Deal closed successfully', created_at: new Date(), updated_at: new Date() },
      { full_name: 'Ananya Joshi', phone: '9666777888', email: 'ananya@email.com', budget: 6000000, interested_property: 'Corner Plot - Phase 2', urgency: 'Medium', questions_asked: 5, site_visit_interest: true, returning_customer: false, score: 70, category: 'Warm', status: 'Follow Up', assigned_agent_id: 2, notes: 'Site visit scheduled for Saturday', created_at: new Date(), updated_at: new Date() },
      { full_name: 'Ramesh Chandra', phone: '9777888999', email: null, budget: 2500000, interested_property: 'Small Plot - Outskirts', urgency: 'Low', questions_asked: 1, site_visit_interest: false, returning_customer: false, score: 0, category: 'Cold', status: 'Closed', assigned_agent_id: null, notes: 'Not interested anymore', created_at: new Date(), updated_at: new Date() },
      { full_name: 'Deepika Verma', phone: '9888999000', email: 'deepika@email.com', budget: 8000000, interested_property: 'Garden Facing Plot', urgency: 'Medium', questions_asked: 6, site_visit_interest: true, returning_customer: false, score: 90, category: 'Hot', status: 'Contacted', assigned_agent_id: 1, notes: 'Interested in corner plot', created_at: new Date(), updated_at: new Date() },
    ], {});

    // ─── Follow-ups ───────────────────────────────────────────────────────────
    await queryInterface.bulkInsert('follow_ups', [
      { lead_id: 1, note: 'Called and discussed plot dimensions. Customer requested brochure.', follow_up_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), status: 'Pending', created_at: new Date(), updated_at: new Date() },
      { lead_id: 2, note: 'Email sent with financing options.', follow_up_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), status: 'Missed', created_at: new Date(), updated_at: new Date() },
      { lead_id: 6, note: 'Site visit confirmed for Saturday 10 AM.', follow_up_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), status: 'Pending', created_at: new Date(), updated_at: new Date() },
      { lead_id: 5, note: 'Deal finalized. Documents signed.', follow_up_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), status: 'Completed', created_at: new Date(), updated_at: new Date() },
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('follow_ups', null, {});
    await queryInterface.bulkDelete('leads', null, {});
    await queryInterface.bulkDelete('agents', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
