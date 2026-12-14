const User = require('../models/User');
const Ticket = require('../models/Ticket');
const { hashPassword } = require('../utils/aiClassifier');

/**
 * Seeds default demo accounts and sample incidents when the database is empty.
 */
async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    await User.updateOne(
      { email: 'admin@helpdesk.com' },
      {
        $setOnInsert: {
          name: 'System Administrator',
          email: 'admin@helpdesk.com',
          passwordHash: hashPassword('admin123'),
          role: 'ADMIN',
          department: 'IT Operations',
          companyName: 'Acme Global Technologies',
          employeeIdCode: 'ADM-001',
          designation: 'IT Operations Lead',
          phone: '+1 (800) 555-0100'
        }
      },
      { upsert: true }
    );
    return;
  }

  const [, staffAlex, staffSarah, empJohn, empEmily] = await User.create([
    {
      name: 'System Administrator',
      email: 'admin@helpdesk.com',
      passwordHash: hashPassword('admin123'),
      role: 'ADMIN',
      department: 'IT Operations',
      companyName: 'Acme Global Technologies',
      employeeIdCode: 'ADM-001',
      designation: 'IT Operations Lead',
      phone: '+1 (800) 555-0100'
    },
    {
      name: 'Alex Support',
      email: 'alex.staff@helpdesk.com',
      passwordHash: hashPassword('staff123'),
      role: 'IT_STAFF',
      department: 'IT Support Team',
      companyName: 'Acme Global Technologies',
      employeeIdCode: 'TECH-201',
      designation: 'Senior Support Engineer',
      experience: '5 Years',
      phone: '+1 (800) 555-0201'
    },
    {
      name: 'Sarah Engineer',
      email: 'sarah.staff@helpdesk.com',
      passwordHash: hashPassword('staff123'),
      role: 'IT_STAFF',
      department: 'Network Operations',
      companyName: 'Acme Global Technologies',
      employeeIdCode: 'TECH-202',
      designation: 'Infrastructure Specialist',
      experience: '7 Years',
      phone: '+1 (800) 555-0202'
    },
    {
      name: 'John Doe',
      email: 'john.doe@company.com',
      passwordHash: hashPassword('employee123'),
      role: 'EMPLOYEE',
      department: 'Engineering',
      companyName: 'Acme Global Technologies',
      employeeIdCode: 'EMP-101',
      designation: 'Software Engineer',
      phone: '+1 (800) 555-0101'
    },
    {
      name: 'Emily Davis',
      email: 'emily.davis@company.com',
      passwordHash: hashPassword('employee123'),
      role: 'EMPLOYEE',
      department: 'Finance Operations',
      companyName: 'Acme Global Technologies',
      employeeIdCode: 'EMP-102',
      designation: 'Financial Analyst',
      phone: '+1 (800) 555-0102'
    }
  ]);

  await Ticket.create([
    {
      ticketNumber: 101,
      title: 'Wi-Fi disconnects frequently in Conference Room B',
      description: 'My laptop keeps dropping the office Wi-Fi network connection whenever I move to meeting room 2B.',
      category: 'NETWORK',
      priority: 'MEDIUM',
      status: 'OPEN',
      contactInfo: 'Ext. 204 / 2nd Floor Room 2B',
      suggestedSolution: 'Verify your Wi-Fi or Ethernet adapter is enabled, toggle Airplane Mode, or check the nearest router/access point.',
      employeeId: empJohn._id,
      employeeName: empJohn.name,
      assignedTo: null,
      assignedName: 'Unassigned',
      messages: []
    },
    {
      ticketNumber: 102,
      title: 'Laptop screen remains black on startup',
      description: 'Pressing the power button turns on the keyboard backlight, but the monitor stays completely dark.',
      category: 'HARDWARE',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      contactInfo: 'Ext. 318 / 3rd Floor Desk 304',
      suggestedSolution: 'Check power and display cables, verify battery delivery, and perform a 15-second hard power reset.',
      employeeId: empEmily._id,
      employeeName: empEmily.name,
      assignedTo: staffAlex._id,
      assignedName: staffAlex.name,
      messages: [
        {
          senderId: empEmily._id,
          senderName: empEmily.name,
          message: 'I held the power button for 15 seconds, but the display is still blank.'
        },
        {
          senderId: staffAlex._id,
          senderName: staffAlex.name,
          message: 'Thanks Emily. I am bringing an external HDMI monitor to Desk 304 to test.'
        }
      ]
    },
    {
      ticketNumber: 103,
      title: 'Forgot company intranet password',
      description: 'Locked out of the internal portal after three failed login attempts this morning.',
      category: 'ACCESS',
      priority: 'LOW',
      status: 'RESOLVED',
      contactInfo: 'Ext. 204',
      suggestedSolution: 'Verify Caps Lock and account email format, or request a directory credential reset.',
      resolution: 'Reset corporate directory credentials and verified portal sign-in with user.',
      employeeId: empJohn._id,
      employeeName: empJohn.name,
      assignedTo: staffSarah._id,
      assignedName: staffSarah.name,
      messages: []
    }
  ]);

  console.log('Seeded initial MongoDB users (5) and sample tickets (3).');
}

module.exports = { seedDatabase };
