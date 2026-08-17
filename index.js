const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');

const TOKEN = 'MTUzODYzMTQyNzE5NTc5NzU2NQ.GtdiI1.c1VxdeYP-fO6CqFz-_RI9Dh9Vj3sVYJgCCBJUc';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration
    ],
    partials: [Partials.Message, Partials.Channel, Partials.GuildMember]
});

client.once('ready', () => {
    console.log(`[أسطوري] البوت اشتغل بنجاح تام باسم: ${client.user.tag}`);
    client.user.setActivity('حماية وإدارة السيرفر 🛡️', { type: 3 }); // Watching status
});

// 1. نظام الحماية البسيط (Anti-Spam & Bad Words / Links)
client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;

    // منع الروابط الخارجية (حماية السيرفر من الاهكرات والتهكير)
    if (message.content.includes('https://') || message.content.includes('http://') || message.content.includes('discord.gg/')) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            await message.delete().catch(() => {});
            const warnMsg = await message.channel.send(`⚠️ **${message.author}**، ممنوع إرسال الروابط أو الدعوات هنا!`);
            setTimeout(() => warnMsg.delete().catch(() => {}), 5000);
            return;
        }
    }

    // 2. أوامر الردود السريعة ونظام التذاكر والتقديم (عبر الكلمات أو الأزرار)
    if (message.content === '!سيتوب_التذاكر' && message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        const embed = new EmbedBuilder()
            .setTitle('🎫 نظام التذاكر والدعم الفني')
            .setDescription('إذا لديك مشكلة أو تريد استفسار، اضغط على الزر أدناه لفتح تذكرة خاصة مع الإدارة.')
            .setColor('#0099ff')
            .setFooter({ text: 'نظام السيرفر الرسمي' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('open_ticket')
                .setLabel('فتح تذكرة 🎫')
                .setStyle(ButtonStyle.Primary)
        );

        await message.channel.send({ embeds: [embed], components: [row] });
        await message.delete();
    }

    if (message.content === '!سيتوب_التقديم' && message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        const embed = new EmbedBuilder()
            .setTitle('📝 نظام التقديم للإدارة')
            .setDescription('هل تود الانضمام لفريق الإدارة؟ اضغط على الزر أدناه لبدء التقديم.')
            .setColor('#00ffcc')
            .setFooter({ text: 'تقديم الرتب والإداريين' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('open_application')
                .setLabel('تقديم على إداري 📝')
                .setStyle(ButtonStyle.Success)
        );

        await message.channel.send({ embeds: [embed], components: [row] });
        await message.delete();
    }
});

// 3. التفاعل مع الأزرار (فتح التذاكر والتقديمات)
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    if (interaction.customId === 'open_ticket') {
        const guild = interaction.guild;
        const channelName = `ticket-${interaction.user.username}`;
        
        // التحقق لو العضو عنده تذكرة مفتوحة من قبل
        const existingChannel = guild.channels.cache.find(c => c.name === channelName);
        if (existingChannel) {
            return interaction.reply({ content: `❌ لديك تذكرة مفتوحة بالفعل: ${existingChannel}`, ephemeral: true });
        }

        const ticketChannel = await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                {
                    id: guild.id,
                    deny: [PermissionFlagsBits.ViewChannel],
                },
                {
                    id: interaction.user.id,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                },
            ],
        });

        const closeRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('close_ticket')
                .setLabel('إغلاق التذكرة 🔒')
                .setStyle(ButtonStyle.Danger)
        );

        await ticketChannel.send({ content: `مرحباً ${interaction.user}! الإدارة ستكون معك قريباً.`, components: [closeRow] });
        await interaction.reply({ content: `✅ تم فتح تذكرتك بنجاح: ${ticketChannel}`, ephemeral: true });
    }

    if (interaction.customId === 'close_ticket') {
        await interaction.reply({ content: '🔒 سيتم إغلاق التذكرة خلال 5 ثواني...' });
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }

    if (interaction.customId === 'open_application') {
        await interaction.reply({ 
            content: '📝 أهلاً بك يا بطل! لتقديم الطلب، يرجى كتابة الرد على هذه الأسئلة في رسالة خاصة أو هنا:\n1. ما هي عمرك؟\n2. كم ساعه تفيد السيرفر؟\n(هذه نسخة تجريبية سريعة للتقديمات).', 
            ephemeral: true 
        });
    }
});

// 4. نظام الترحيب بالأعضاء الجدد
client.on('guildMemberAdd', member => {
    const welcomeChannel = member.guild.channels.cache.find(c => c.name === 'welcome' || c.name === 'الترحيب');
    if (!welcomeChannel) return;

    const embed = new EmbedBuilder()
        .setTitle('👋 عضو جديد انضم إلينا!')
        .setDescription(`أهلاً بك يا ${member} في سيرفرنا! نورتنا وشرفت.`)
        .setColor('#00ff00')
        .setThumbnail(member.user.displayAvatarURL());

    welcomeChannel.send({ embeds: [embed] });
});

client.login(MTUzODYzMTQyNzE5NTc5NzU2NQ.Gd2R9k.kLu2GNZeHIVnEmO22BUOKf6xp3hO-4BpMkBuWg);