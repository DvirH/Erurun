module.exports = {
  apps: [{
    name: "ereuron",
    script: "node_modules/.bin/next",
    args: "start",
    env: { NODE_ENV: "production", PORT: 3000 },
    instances: 1,
    autorestart: true,
    max_memory_restart: "512M",
  }],
};
