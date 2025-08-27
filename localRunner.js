const http = require("serverless-http");
const dotenv = require("dotenv");

dotenv.config();

const { bot } = require("./confession-bot");

bot.launch();

// Enable graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))