/**
 * Seed realistic data for Blue Himalayan Boys Hostel.
 * Run:  node src/utils/seedData.js
 */
const sequelize = require('../config/db');
const { User, Student, Staff, Room, Fee, Invoice, Complaint, Notice, MessSchedule, Notification } = require('../models');
const bcrypt = require('bcryptjs');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');

    // Sync tables (force = drop + recreate)
    await sequelize.sync({ force: true });
    console.log('Tables recreated');

    // ── Admin user ──────────────────────────────────────────────
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.scope('withPassword').create({
      name: 'Admin User',
      email: 'admin@hostel.com',
      password: adminPassword,
      role: 'admin',
      phone: '0300-1234567',
      isActive: true,
    }, { hooks: false });
    console.log('Admin created: admin@hostel.com / admin123');

    // ── Rooms (35 total) ─────────────────────────────────────────
    // Pricing: 1-seater = 20,000 | 2-seater = 17,000 | 3-seater = 13,000 | 4-seater = 15,000
    const roomData = [
      // Floor 1 — 9 rooms
      { roomNumber: '1', floor: 1, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '2', floor: 1, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '3', floor: 1, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '4', floor: 1, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '5', floor: 1, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '6', floor: 1, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '7', floor: 1, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '8', floor: 1, type: '1-seater', capacity: 1, monthlyRent: 20000 },
      { roomNumber: '9', floor: 1, type: '1-seater', capacity: 1, monthlyRent: 20000 },

      // Floor 2 — 9 rooms
      { roomNumber: '10', floor: 2, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '11', floor: 2, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '12', floor: 2, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '13', floor: 2, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '14', floor: 2, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '15', floor: 2, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '16', floor: 2, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '17', floor: 2, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '18', floor: 2, type: '2-seater', capacity: 2, monthlyRent: 17000 },

      // Floor 3 — 9 rooms
      { roomNumber: '19', floor: 3, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '20', floor: 3, type: '1-seater', capacity: 1, monthlyRent: 20000 },
      { roomNumber: '21', floor: 3, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '22', floor: 3, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '23', floor: 3, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '24', floor: 3, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '25', floor: 3, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '26', floor: 3, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '27', floor: 3, type: '3-seater', capacity: 3, monthlyRent: 13000 },

      // Floor 4 — 8 rooms
      { roomNumber: '28', floor: 4, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '29', floor: 4, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '30', floor: 4, type: '2-seater', capacity: 2, monthlyRent: 17000 },
      { roomNumber: '31', floor: 4, type: '1-seater', capacity: 1, monthlyRent: 20000 },
      { roomNumber: '32', floor: 4, type: '1-seater', capacity: 1, monthlyRent: 20000 },
      { roomNumber: '33', floor: 4, type: '3-seater', capacity: 3, monthlyRent: 13000 },
      { roomNumber: '34', floor: 4, type: '4-seater', capacity: 4, monthlyRent: 15000 },
      { roomNumber: '35', floor: 4, type: '2-seater', capacity: 2, monthlyRent: 17000 },
    ];
    const rooms = await Room.bulkCreate(roomData);
    console.log(`${rooms.length} rooms created (35 total)`);

    // ── Mess Schedule (Blue Himalayan Boys Hostel menu) ─────────
    await MessSchedule.bulkCreate([
      {
        day: 'Saturday',
        breakfast: 'آلو بھجیا، چائے، پراٹھا (Aloo Bhujia, Chai, Paratha)',
        lunch: 'دال چنا، روٹی (Dal Chana, Roti)',
        dinner: 'چکن قورمہ (Chicken Qorma)',
      },
      {
        day: 'Sunday',
        breakfast: 'نوٹ — اتوار کا کھانا 11 بجے ملے گا (Brunch at 11:00 AM)',
        lunch: 'آلو گوشت (Aloo Gosht)',
        dinner: 'دال لوبیا (Dal Lobia)',
        note: 'اتوار کا کھانا 11 بجے ملے گا (Sunday meal served at 11:00 AM)',
      },
      {
        day: 'Monday',
        breakfast: 'انڈہ فرائی، چائے، پرائٹہ (Anda Fry, Chai, Paratha)',
        lunch: 'آلو انڈہ (Aloo Anda)',
        dinner: 'مکس سبزی (Mix Sabzi)',
      },
      {
        day: 'Tuesday',
        breakfast: 'حلوہ، پراٹھا، چائے (Halwa, Paratha, Chai)',
        lunch: 'دال ماش، روٹی (Dal Mash, Roti)',
        dinner: 'چکن بریانی (Chicken Biryani)',
      },
      {
        day: 'Wednesday',
        breakfast: 'چنے، پراٹھا، چائے (Chanay, Paratha, Chai)',
        lunch: 'مکس سبزی، روٹی (Mix Sabzi, Roti)',
        dinner: 'چکن قورمہ (Chicken Qorma)',
      },
      {
        day: 'Thursday',
        breakfast: 'فروٹ جام، پراٹھا، چائے (Fruit Jam, Paratha, Chai)',
        lunch: 'انڈہ کاری، روٹی (Anda Curry, Roti)',
        dinner: 'دال چاول (Dal Chawal)',
      },
      {
        day: 'Friday',
        breakfast: 'چنے، پراٹھا، چائے (Chanay, Paratha, Chai)',
        lunch: 'چنے چاول (Chanay Chawal)',
        dinner: 'آلو گوشت (Aloo Gosht)',
      },
    ]);
    console.log('Mess schedule seeded (7 days)');

    // ── Students ────────────────────────────────────────────────
    const studentNames = [
      { name: 'Ahmad Khan', email: 'ahmad@student.com', phone: '0301-1111111', cnic: '35201-1234567-1', guardian: 'Usman Khan', gPhone: '0300-1111111' },
      { name: 'Sara Ahmed', email: 'sara@student.com', phone: '0302-2222222', cnic: '35201-2345678-2', guardian: 'Tariq Ahmed', gPhone: '0300-2222222' },
      { name: 'Ali Raza', email: 'ali@student.com', phone: '0303-3333333', cnic: '35201-3456789-3', guardian: 'Raza Ali', gPhone: '0300-3333333' },
      { name: 'Fatima Noor', email: 'fatima@student.com', phone: '0304-4444444', cnic: '35201-4567890-4', guardian: 'Noor Bano', gPhone: '0300-4444444' },
      { name: 'Hassan Malik', email: 'hassan@student.com', phone: '0305-5555555', cnic: '35201-5678901-5', guardian: 'Malik Sahab', gPhone: '0300-5555555' },
      { name: 'Zainab Bibi', email: 'zainab@student.com', phone: '0306-6666666', cnic: '35201-6789012-6', guardian: 'Bibi Amna', gPhone: '0300-6666666' },
    ];

    const studentPassword = await bcrypt.hash('student123', 12);
    for (let i = 0; i < studentNames.length; i++) {
      const s = studentNames[i];
      const user = await User.scope('withPassword').create({
        name: s.name, email: s.email, password: studentPassword, role: 'student', phone: s.phone, isActive: true,
      }, { hooks: false });

      const roomId = rooms[i % rooms.length].id;
      await Student.create({
        userId: user.id, cnic: s.cnic, guardianName: s.guardian, guardianPhone: s.gPhone,
        roomId, admissionDate: '2026-01-15', status: 'active',
      });

      // Update room occupancy
      const room = rooms[i % rooms.length];
      const occ = room.occupied + 1;
      let st = 'partially_occupied';
      if (occ >= room.capacity) st = 'full';
      await room.update({ occupied: occ, status: st });
    }
    console.log(`${studentNames.length} students created (password: student123)`);

    // ── Staff ───────────────────────────────────────────────────
    await Staff.bulkCreate([
      { name: 'Akbar Warden', role: 'warden', shift: 'day', email: 'akbar@hostel.com', phone: '0311-1111111', hireDate: '2025-06-01', status: 'active' },
      { name: 'Bashir Guard', role: 'security', shift: 'night', email: 'bashir@hostel.com', phone: '0312-2222222', hireDate: '2025-08-15', status: 'active' },
      { name: 'Champa Cleaner', role: 'cleaner', shift: 'morning', phone: '0313-3333333', hireDate: '2025-09-01', status: 'active' },
    ]);
    console.log('3 staff members created');

    // ── Fees ────────────────────────────────────────────────────
    const students = await Student.findAll({ include: [{ association: 'room' }] });
    const months = ['January', 'February', 'March', 'April', 'May', 'June'];
    let invoiceCounter = 0;
    for (const student of students) {
      const rent = student.room ? Number(student.room.monthlyRent) : 15000;
      for (const month of months) {
        const isPaid = Math.random() > 0.3;
        const fee = await Fee.create({
          studentId: student.id, month, year: 2026, amount: rent,
          dueDate: `2026-${String(months.indexOf(month) + 1).padStart(2, '0')}-10`,
          paidDate: isPaid ? `2026-${String(months.indexOf(month) + 1).padStart(2, '0')}-08` : null,
          status: isPaid ? 'paid' : 'unpaid',
          paymentMethod: isPaid ? ['cash', 'bank_transfer', 'online'][Math.floor(Math.random() * 3)] : null,
        });
        invoiceCounter++;
        await Invoice.create({
          feeId: fee.id,
          invoiceNumber: `INV-${String(invoiceCounter).padStart(4, '0')}`,
          totalAmount: rent,
          breakdown: { rent: rent, utilities: 0, fines: 0, discounts: 0 },
        });
      }
    }
    console.log('Fees & invoices seeded');

    // ── Complaints ──────────────────────────────────────────────
    const categories = ['plumbing', 'electrical', 'furniture', 'internet', 'cleaning'];
    const priorities = ['low', 'medium', 'high'];
    const statuses = ['pending', 'in_progress', 'resolved'];
    for (let i = 0; i < 8; i++) {
      const student = students[i % students.length];
      await Complaint.create({
        studentId: student.id, roomId: student.roomId,
        category: categories[i % categories.length],
        title: `Issue #${i + 1} — ${categories[i % categories.length]}`,
        description: `Detailed description of the ${categories[i % categories.length]} issue in room. Please resolve it soon.`,
        priority: priorities[i % priorities.length],
        status: statuses[i % statuses.length],
        adminResponse: statuses[i % statuses.length] !== 'pending' ? 'We are looking into it.' : null,
      });
    }
    console.log('8 complaints seeded');

    // ── Notices ─────────────────────────────────────────────────
    await Notice.bulkCreate([
      { title: 'Hostel Maintenance', message: 'Water supply will be disrupted on Friday 10am-2pm for maintenance.', priority: 'high', targetAudience: 'all', postedBy: admin.id },
      { title: 'Fee Reminder', message: 'All pending fees must be submitted by the 15th of this month.', priority: 'medium', targetAudience: 'all', postedBy: admin.id },
      { title: 'Floor 2 Cleaning', message: 'Deep cleaning scheduled for Floor 2 on Saturday morning.', priority: 'low', targetAudience: 'floor', targetFloor: 2, postedBy: admin.id },
    ]);
    console.log('3 notices seeded');

    // ── Notifications ──────────────────────────────────────────
    const studentUsers = await User.findAll({ where: { role: 'student' } });
    const notificationSeed = [
      { userId: admin.id, type: 'fee', title: 'Fee payment received', message: 'Ahmad Khan paid March fee (Rs. 15,000) via bank transfer.' },
      { userId: admin.id, type: 'complaint', title: 'New complaint submitted', message: 'Sara Ahmed submitted a plumbing complaint: Issue #1.' },
      { userId: admin.id, type: 'notice', title: 'Notice posted', message: 'Hostel Maintenance notice published successfully.' },
    ];
    for (const s of studentUsers) {
      notificationSeed.push({
        userId: s.id, type: 'fee', title: 'Fee Reminder', message: `Your ${['January','February'][s.id % 2]} fee is due. Please pay by the 10th.`, isRead: false,
      });
      notificationSeed.push({
        userId: s.id, type: 'notice', title: 'New Notice', message: 'Water supply will be disrupted on Friday for maintenance.', isRead: false,
      });
    }
    await Notification.bulkCreate(notificationSeed);
    console.log(`${notificationSeed.length} notifications seeded`);

    console.log('\n✅ Blue Himalayan Boys Hostel — Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
