const http = require("serverless-http");
const { bot } = require("./confession-bot");

exports.confessionalsBot = http(bot.webhookCallback("/telegraf"));