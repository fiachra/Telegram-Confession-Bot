const { Telegraf, Markup } = require('telegraf');
const { message } = require('telegraf/filters');

// Configuration from environment variables
const token = process.env.BOT_TOKEN;
const adminGroup = parseInt(process.env.ADMIN_GROUP, 10);
const superGroup = parseInt(process.env.SUPER_GROUP, 10);
const confessionsTopicThreadId = parseInt(process.env.CONFESSIONS_TOPIC_THREAD_ID, 10);

const fiachraUserId = 8489088284

const reviewRepResp = "As a reply to this message send me the final confession to be posted.";

// Create bot instance
const bot = new Telegraf(token);

// Logging setup
console.log('Starting confession bot...');

bot.command('confess', (ctx) => {
    const username = ctx.botInfo.username; // your bot username
    const deepLink = `https://t.me/${username}?start=from_group`;
  
    return ctx.reply(
      'Hi. Click below to start a private chat with me and share your confession. If you did this is a public channel, you might wait a while to send your confession.',
      Markup.inlineKeyboard([
        [Markup.button.url('Open DM with Bot', deepLink)]
      ])
    );
  });
  

bot.start((ctx) => {
    const args = ctx.payload; // "from_group" if user clicked the link
    if (args === 'from_group') {
        ctx.reply('Hi. Just tell me your confession here and it will be sent for anonymous review');
    } else {
        ctx.reply('Hello! This is our private chat.');
    }
});

// Handler for review button callback
bot.action('review', async (ctx) => {
    try {
        console.log('Review callback received');

        // Remove inline keyboard
        await ctx.editMessageReplyMarkup({ inline_keyboard: [] });

        // Send review instruction
        console.log('Sending review instruction');
        const val = await ctx.reply(reviewRepResp, {
            reply_parameters: { message_id: ctx.callbackQuery.message && ctx.callbackQuery.message.message_id }
        });
        console.log('Review instruction sent', val);
        await ctx.answerCbQuery();
    } catch (error) {
        console.error('Error handling review callback:', error);
    }
});

// Handler for approve button callback
bot.action('approve', async (ctx) => {
    try {
        console.log('Approve callback received');
        const callbackMessage = ctx.callbackQuery.message;

        if (callbackMessage && 'reply_to_message' in callbackMessage && callbackMessage.reply_to_message) {
            // Copy the original confession to destination channel
            await ctx.telegram.sendMessage(
                superGroup,
                `<i>Confession approved by Admin</i> <blockquote> ${callbackMessage.reply_to_message.text} </blockquote>`,
                {
                    message_thread_id: confessionsTopicThreadId,
                    parse_mode: 'HTML'
                }
            );
            // Remove inline keyboard
            await ctx.editMessageReplyMarkup({ inline_keyboard: [] });

            // Notify admin
            await ctx.answerCbQuery('Confession has been posted!', { show_alert: true });
        }
    } catch (error) {
        console.error('Error handling approve callback:', error);
        await ctx.answerCbQuery('Error posting confession', { show_alert: true });
    }
});

bot.hears('getChannelInfo', async (ctx) => {

    const message = ctx.message;

    if (message.from.id !== fiachraUserId) {
        await ctx.reply('Hmm, what did you think would happen?');
        return;
    }

    const channelInfo = ctx.message?.chat;

    if(channelInfo.type === 'supergroup') {
        channelInfo.thread = message.message_thread_id;
    }

    const channelInfoStr = JSON.stringify(channelInfo, null, 2);

    await ctx.reply(`<pre>${channelInfoStr}</pre>`, { parse_mode: 'HTML' });
});

// Handler for new confessions (private messages, not from admin group, not /start command)
bot.on(message('text'), async (ctx) => {

    if (ctx.message.text.startsWith('/')) {
        return;
    }

    if (ctx.chat.id === adminGroup) {
        if(!ctx.message.reply_to_message){
            return;
        }

        const replyToMessage = ctx.message.reply_to_message;

        if (replyToMessage.text.startsWith(reviewRepResp)) {
            try {
                // Copy the reviewed confession to destination channel
                await ctx.telegram.copyMessage(superGroup, ctx.chat.id, ctx.message.message_id, {message_thread_id: confessionsTopicThreadId});
        
                // Edit the original review message
                await ctx.telegram.editMessageText(
                    ctx.chat.id,
                    replyToMessage.message_id,
                    undefined,
                    '<i>This confession has been reviewed and Posted!</i>',
                    { parse_mode: 'HTML' }
                );
            } catch (error) {
                console.error('Error handling review reply:', error);
            }
        } else {
            return;
        }
    }

    // Skip if not a private chat
    if (ctx.chat.type !== 'private') {
        return;
    }

    try {
        // Forward message to admin group
        const sentMsg = await ctx.telegram.sendMessage(adminGroup, ctx.message.text);

        // Create inline keyboard for admin actions
        const keyboard = {
            inline_keyboard: [
                [
                    { text: '📝 Review', callback_data: 'review' },
                    { text: '✅ Approve', callback_data: 'approve' }
                ]
            ]
        };

        // Get user information
        const user = ctx.message.from;
        const userInfo = user.username 
            ? `<a href="https://t.me/${user.username}">@${user.username}</a>` 
            : `${user.first_name}${user.last_name ? ' ' + user.last_name : ''} (ID: ${user.id})`;

        await ctx.telegram.sendMessage(
            adminGroup,
            `<i>Confession submitted by ${userInfo} For Admin Review</i> <blockquote> ${ctx.message.text} </blockquote>`,
            {
                reply_parameters: { message_id: sentMsg.message_id },
                parse_mode: 'HTML',
                reply_markup: keyboard
            }
        );

        await ctx.reply('This confession will appear shortly ✨ please note that only Lady Bambi has access to this for moderation purposes.');
    } catch (error) {
        console.error('Error handling confession:', error);
    }
});

// Error handling
bot.catch((err, ctx) => {
    console.error('Bot error:', err);
    console.error('Context:', ctx.update);
});

// // Launch bot
// bot.launch().then(() => {
//     console.log('Confession bot started successfully!');
// }).catch((error) => {
//     console.error('Failed to start bot:', error);
// });

exports.bot = bot;

// exports.confessionalsBot = http(bot.webhookCallback("/telegraf"));