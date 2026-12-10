// Class schedule data used by checkin.js
// Format: 'Class radio value': { Day: [ [start, end], ... ] }
// Day keys: Sun Mon Tue Wed Thu Fri Sat
// Times must look like '6:30pm' (same format as the time radio buttons).
window.CLASS_SCHEDULE = {
  'Muay Thai': {
    Mon: [['6:30pm', '7:30pm']],
    Tue: [['11:00am', '12:00pm'], ['6:30pm', '7:30pm']],
    Wed: [['5:30pm', '6:30pm']],
    Fri: [['11:00am', '12:00pm']],
    Sat: [['2:00pm', '3:00pm']]
  },

  // Includes Gi, No-Gi, Women-Only and Roll sessions
  'BJJ Gracie Jiu-Jitsu': {
    Mon: [['12:00pm', '1:00pm'], ['5:30pm', '6:30pm'], ['7:30pm', '9:00pm']],
    Tue: [['7:30pm', '9:00pm']],
    Wed: [['6:00am', '7:00am'], ['12:00pm', '1:00pm'], ['6:30pm', '8:00pm']],
    Thu: [['11:00am', '12:00pm'], ['6:30pm', '8:00pm']],
    Fri: [['5:30pm', '6:30pm']],
    Sat: [['12:00pm', '1:00pm'], ['1:00pm', '2:00pm']]
  },

  // Only the "Jiu-Jitsu / CSW / MMA (No Gi)" sessions
  'CSW Combat Submission Wrestling': {
    Mon: [['7:30pm', '9:00pm']],
    Wed: [['6:00am', '7:00am'], ['6:30pm', '8:00pm']],
    Thu: [['11:00am', '12:00pm']]
  },

  'Silat': {
    Wed: [['8:00pm', '9:00pm']],
    Fri: [['6:30pm', '7:30pm']]
  },

  'Kali': {
    Mon: [['11:00am', '12:00pm']],
    Wed: [['11:00am', '12:00pm'], ['8:00pm', '9:00pm']],
    Sat: [['11:00am', '12:00pm']]
  },

  'Wing Chun': {
    Mon: [['7:30pm', '9:00pm']],
    Wed: [['10:00am', '11:00am']],
    Sat: [['9:00am', '10:00am']]
  },

  'JKD Jeet Kune Do': {
    Wed: [['11:00am', '12:00pm']],
    Sat: [['10:00am', '11:00am']]
  }
};