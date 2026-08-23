require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Team = require('../models/Team');
const Player = require('../models/Player');
const AuctionHistory = require('../models/AuctionHistory');

const teamsData = [
  { name: 'Bangalore Blasters', colorCode: '#ef4444', captainOrOwner: 'Vikram Reddy' },
  { name: 'Chennai Spikers', colorCode: '#eab308', captainOrOwner: 'Karthik Raja' },
  { name: 'Delhi Defenders', colorCode: '#3b82f6', captainOrOwner: 'Amit Sharma' },
  { name: 'Hyderabad Hawks', colorCode: '#10b981', captainOrOwner: 'Sanjay Rao' },
  { name: 'Kochi Kings', colorCode: '#8b5cf6', captainOrOwner: 'Rahul Nair' },
  { name: 'Mumbai Meteors', colorCode: '#ec4899', captainOrOwner: 'Pranav Patil' },
  { name: 'Kolkata Knights', colorCode: '#14b8a6', captainOrOwner: 'Subhash Bose' },
  { name: 'Punjab Panthers', colorCode: '#f97316', captainOrOwner: 'Gurpreet Singh' },
];

const indianSurnames = ['Kumar', 'Singh', 'Rao', 'Nair', 'Patel', 'Sharma', 'Reddy', 'Kulal', 'Venkatesh', 'Verma', 'Gowda', 'Shetty', 'Pillai', 'Joshi', 'Choudhury', 'Sen', 'Das', 'Roy', 'Prasad', 'Yadav'];
const indianFirstNames = ['Rahul', 'Arjun', 'Kiran', 'Sai', 'Anish', 'Rohan', 'Pranav', 'Vivek', 'Siddharth', 'Aditya', 'Vikram', 'Deepak', 'Manish', 'Harish', 'Sanjay', 'Kartik', 'Ashwin', 'Varun', 'Nikhil', 'Suraj', 'Girish', 'Tushar', 'Akash', 'Bharat', 'Yash', 'Rishabh', 'Ishaan', 'Dev', 'Kabir', 'Abhishek', 'Mayank', 'Jatin', 'Alok', 'Puneet', 'Tarun', 'Manoj', 'Vijay', 'Rajesh', 'Suresh', 'Ramesh', 'Harpreet', 'Manpreet', 'Balaji', 'Pradeep', 'Gaurav', 'Narendra', 'Sameer', 'Ajay', 'Kamal', 'Bhuvan'];

const colleges = ['IIT Madras', 'BITS Pilani', 'Delhi University', 'SRM University', 'Lovely Professional University', 'PSG Tech', 'RV College of Engineering', 'Loyola College', 'Christ University', 'St. Xavier\'s College', 'Anna University', 'Manipal Institute of Technology', 'VIT Vellore', 'Osmania University', 'Jadavpur University', 'Mumbai University'];
const districts = ['Udupi', 'Dakshina Kannada', 'Chennai', 'Coimbatore', 'Kochi', 'Thiruvananthapuram', 'Hyderabad', 'Bangalore Urban', 'Mysore', 'Pune', 'Thane', 'Gurgaon', 'Noida', 'Ludhiana', 'Amritsar', 'Visakhapatnam'];
const states = ['Karnataka', 'Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Telangana', 'Maharashtra', 'Delhi', 'Punjab', 'West Bengal', 'Gujarat', 'Haryana', 'Uttar Pradesh'];

const positions = ['Setter', 'Outside Hitter', 'Opposite', 'Middle Blocker', 'Libero'];

const seed = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/volleybid';
    console.log(`Connecting to database for seeding: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    // Clear existing data
    await User.deleteMany({});
    await Event.deleteMany({});
    await Team.deleteMany({});
    await Player.deleteMany({});
    await AuctionHistory.deleteMany({});
    console.log('Database cleared.');

    // 1. Create Users
    const admin = await User.create({
      name: 'Super Administrator',
      username: 'admin',
      password: 'admin123',
      role: 'ADMIN',
    });

    const operator = await User.create({
      name: 'Stage Operator',
      username: 'operator',
      password: 'operator123',
      role: 'OPERATOR',
    });
    console.log('Users seeded: admin/admin123 and operator/operator123');

    // 2. Create Event
    const event = await Event.create({
      name: 'VolleyBid Premier League 2026',
      logo: '',
      primaryColor: '#0b0f19',
      secondaryColor: '#f59e0b',
      date: new Date('2026-10-15'),
      venue: 'Kanteerava Indoor Stadium, Bangalore',
      description: 'The ultimate professional volleyball auction for corporate clubs.',
      startingBudget: 100000,
      status: 'LIVE',
    });
    console.log('Live Event seeded.');

    // 3. Create Teams
    const teams = [];
    for (const t of teamsData) {
      const team = await Team.create({
        eventId: event._id,
        name: t.name,
        colorCode: t.colorCode,
        captainOrOwner: t.captainOrOwner,
        initialBudget: event.startingBudget,
        remainingBudget: event.startingBudget,
      });
      teams.push(team);
    }
    console.log(`Seeded ${teams.length} teams.`);

    // 4. Create 50 Players
    const players = [];
    for (let i = 1; i <= 50; i++) {
      const serialNumber = i.toString().padStart(3, '0');
      const firstName = indianFirstNames[i % indianFirstNames.length];
      const lastName = indianSurnames[i % indianSurnames.length];
      const name = `${firstName} ${lastName}`;
      
      const pos = positions[i % positions.length];
      const college = colleges[i % colleges.length];
      const district = districts[i % districts.length];
      const state = states[i % states.length];

      // Ratings
      const attackRating = Math.floor(Math.random() * 30) + 65; // 65-95
      const defenseRating = Math.floor(Math.random() * 30) + 65;
      const blockingRating = Math.floor(Math.random() * 30) + 65;
      const servingRating = Math.floor(Math.random() * 30) + 65;
      const overallRating = Math.round((attackRating + defenseRating + blockingRating + servingRating) / 4);

      const heightFeet = Math.floor(Math.random() * 2) + 5; // 5-6
      const heightInches = Math.floor(Math.random() * 12); // 0-11
      const height = `${heightFeet}'${heightInches}"`;
      const weight = `${Math.floor(Math.random() * 25) + 65} kg`; // 65-90 kg

      const basePrice = Math.floor((overallRating - 60) * 100) * 10; // ₹500 to ₹3500 scale

      const player = await Player.create({
        eventId: event._id,
        serialNumber,
        name,
        photo: '', // default placeholder will render
        age: Math.floor(Math.random() * 7) + 18, // 18-24
        gender: 'Male',
        height,
        weight,
        jerseyNumber: Math.floor(Math.random() * 99) + 1,
        position: pos,
        college,
        district,
        state,
        experience: `${Math.floor(Math.random() * 4) + 1} Years`,
        previousTeam: i % 3 === 0 ? 'State Sub-Juniors' : 'None',
        achievements: i % 4 === 0 ? 'Best Spiker (Inter-University)' : 'Represented District Team',
        matchesPlayed: Math.floor(Math.random() * 40) + 10,
        attackRating,
        defenseRating,
        blockingRating,
        servingRating,
        overallRating,
        basePrice,
        status: 'AVAILABLE',
      });
      players.push(player);
    }
    console.log(`Seeded ${players.length} players.`);

    // 5. Simulate 10 SOLD players and 5 UNSOLD players
    // We will sell players 1 to 10 to teams, and mark 11 to 15 as UNSOLD
    
    // SOLD SIMULATIONS
    for (let i = 0; i < 10; i++) {
      const player = players[i];
      const team = teams[i % teams.length];
      const soldPrice = player.basePrice + Math.floor(Math.random() * 4) * 2000 + 1000;

      // Deduct budget
      team.remainingBudget -= soldPrice;
      team.totalSpent += soldPrice;
      team.purchasedPlayers.push(player._id);
      await team.save();

      // Update player
      player.status = 'SOLD';
      player.soldTeam = team._id;
      player.soldPrice = soldPrice;
      await player.save();

      // History
      await AuctionHistory.create({
        eventId: event._id,
        player: player._id,
        team: team._id,
        status: 'SOLD',
        price: soldPrice,
      });
    }

    // UNSOLD SIMULATIONS
    for (let i = 10; i < 15; i++) {
      const player = players[i];
      player.status = 'UNSOLD';
      await player.save();

      await AuctionHistory.create({
        eventId: event._id,
        player: player._id,
        team: null,
        status: 'UNSOLD',
        price: 0,
      });
    }

    console.log('Auction simulations completed (10 SOLD, 5 UNSOLD).');
    console.log('Database seeding successfully finished.');
    process.exit(0);
  } catch (err) {
    console.error(`Seeding failed: ${err.message}`);
    process.exit(1);
  }
};

seed();
