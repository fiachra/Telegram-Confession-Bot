const { Telegraf, Markup } = require('telegraf');
const { message } = require('telegraf/filters');

// Configuration from environment variables
const token = process.env.BOT_TOKEN;
const adminGroup = parseInt(process.env.ADMIN_GROUP, 10);
const destChan = parseInt(process.env.DEST_CHAN, 10);
const superGroup = parseInt(process.env.SUPER_GROUP, 10);
const confessionsTopicThreadId = parseInt(process.env.CONFESSIONS_TOPIC_THREAD_ID, 10);
const adminTopicThreadId = parseInt(process.env.ADMIN_TOPIC_THREAD_ID, 10);

const reviewRepResp = "As a reply to this message send me the final confession to be posted.";

// Create bot instance
const bot = new Telegraf(token);

// Logging setup
console.log('Starting confession bot...');

bot.command('confess', (ctx) => {
    const username = ctx.botInfo.username; // your bot username
    const deepLink = `https://t.me/${username}?start=from_group`;
  
    return ctx.reply(
      'Hi. Click below to start a private chat with me and share your confession',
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

        await ctx.telegram.sendMessage(
            adminGroup,
            `<i>Confession submitted by Anonymous For Admin Review</i> <blockquote> ${ctx.message.text} </blockquote>`,
            {
                reply_parameters: { message_id: sentMsg.message_id },
                parse_mode: 'HTML',
                reply_markup: keyboard
            }
        );

        await ctx.reply('Confession forwarded to admin group');
    } catch (error) {
        console.error('Error handling confession:', error);
    }
});

// Handler for review button callback
bot.action('review', async (ctx) => {
    try {
        await ctx.answerCbQuery();

        // Remove inline keyboard
        await ctx.editMessageReplyMarkup({ inline_keyboard: [] });

        // Send review instruction
        await ctx.reply(reviewRepResp, {
            reply_parameters: { message_id: ctx.callbackQuery.message && ctx.callbackQuery.message.message_id }
        });
    } catch (error) {
        console.error('Error handling review callback:', error);
    }
});

// Handler for approve button callback
bot.action('approve', async (ctx) => {
    try {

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
            // await ctx.telegram.copyMessage(
            //     superGroup,
            //     callbackMessage.chat.id,
            //     callbackMessage.reply_to_message.message_id,
            //     {message_thread_id: confessionsTopicThreadId}
            // );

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

// Handler for replies in admin group (for reviewed confessions)
bot.on(message('text'), async (ctx) => {
    // Only process messages in admin group that are replies
    if (ctx.chat.id !== adminGroup || !ctx.message.reply_to_message) {
        return;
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