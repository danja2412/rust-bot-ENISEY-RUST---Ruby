const fs = require('fs');
const { Client, GatewayIntentBits, ActivityType } = require('discord.js');
const { DateTime } = require('luxon');

// ────────────────────────────────────────────────
// Rust Wipe Countdown Bot
// Made by MichaelL11
// Status shows the exact time till forcewipe (first Thursday 2PM ET)
// ────────────────────────────────────────────────

console.log('Rust Wipe Countdown Bot • Made by MichaelL11');
console.log('───────────────────────────────────────────────');

let config;
try {
  config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
} catch (err) {
  console.error('Failed to load config.json:', err.message);
  process.exit(1);
}

const TOKEN = config.token;

if (!TOKEN || TOKEN.includes('YOUR_')) {
  console.error('Error: Please set your real bot token in config.json');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
  updateStatus();
  setInterval(updateStatus, 60000); // Update every minute
});

function getNextWipe() {
  const tz = 'America/New_York';
  let now = DateTime.now().setZone(tz);

  let year = now.year;
  let month = now.month;

  let wipe = getFirstThursdayWipe(year, month, tz);

  if (wipe < now) {
    const next = now.plus({ months: 1 });
    wipe = getFirstThursdayWipe(next.year, next.month, tz);
  }

  return wipe;
}

function getFirstThursdayWipe(year, month, timezone) {
  const firstDay = DateTime.fromObject({ year, month, day: 1 }, { zone: timezone });
  const daysToThursday = (4 - firstDay.weekday + 7) % 7;
  const firstThursday = firstDay.plus({ days: daysToThursday });

  return firstThursday.set({ hour: 14, minute: 0, second: 0, millisecond: 0 });
}

function updateStatus() {
  const now = DateTime.now().setZone('America/New_York');
  const nextWipe = getNextWipe();
  
  const diff = nextWipe.diff(now, ['days', 'hours', 'minutes']);

  const days = Math.floor(diff.days);
  const hours = Math.floor(diff.hours);
  const minutes = Math.floor(diff.minutes);

  let timeLeft = '';

  if (days > 0) {
    timeLeft = `${days}d ${hours}h ${minutes.toString().padStart(2, '0')}m`;
  } else if (hours > 0) {
    timeLeft = `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  } else if (minutes > 0) {
    timeLeft = `${minutes}m`;
  } else {
    timeLeft = 'Wipe!';
  }

  client.user.setPresence({
    activities: [{
      name: timeLeft,
      type: ActivityType.Watching
    }],
    status: 'online'
  });

  console.log(`Status updated: ${timeLeft}`);
}

client.login(TOKEN)
  .catch(err => {
    console.error('Login failed:', err);
    process.exit(1);
  });