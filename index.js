const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildPresences
    ]
});

// عند اشتغال البوت بنجاح
client.once('ready', () => {
    console.log(`[SUCCESS] Logged in as ${client.user.tag}! Bot is online and ready.`);
    client.user.setActivity('YaseenBot | !help', { type: 0 });
});

// 1. نظام الترحيب بالأعضاء الجدد المتطور
client.on('guildMemberAdd', member => {
    const welcomeChannel = member.guild.channels.cache.find(channel => channel.name === 'welcome' || channel.name === 'الترحيب');
    if (!welcomeChannel) return;

    const welcomeEmbed = new EmbedBuilder()
        .setTitle('👋 عضو جديد انضم إلى عائلتنا!')
        .setDescription(`أهلاً بك يا ${member} في سيرفرنا! نورتنا وشرفتـنا بوجودك معنا. نتمنى لك قضاء أوقات ممتعة.`)
        .setColor('#00ff00')
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
        .addFields(
            { name: '📊 عدد أعضاء السيرفر', value: `${member.guild.memberCount} عضواً`, inline: true },
            { name: '🛡️ تاريخ انضمامك لديسكورد', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
        )
        .setFooter({ text: 'YaseenBot Welcome System', iconURL: member.guild.iconURL() })
        .setTimestamp();

    welcomeChannel.send({ embeds: [welcomeEmbed] });
});

// 2. نظام الردود والأوامر التفاعلية المتكاملة
client.on('messageCreate', async message => {
    if (message.author.bot) return;

    const args = message.content.trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // أمر البينج (للتحقق من استجابة البوت)
    if (command === '!ping') {
        const pingEmbed = new EmbedBuilder()
            .setTitle('🏓 Pong!')
            .setDescription(`سرعة استجابة البوت هي: **${client.ws.ping}ms**`)
            .setColor('#3498db')
            .setTimestamp();
        
        await message.reply({ embeds: [pingEmbed] });
    }

    // أمر المساعدة (!help)
    else if (command === '!help') {
        const helpEmbed = new EmbedBuilder()
            .setTitle('🤖 قائمة أوامر YaseenBot الاحترافية')
            .setDescription('هذه هي الأوامر المتاحة حالياً للاستخدام في السيرفر:')
            .setColor('#9b59b6')
            .addFields(
                { name: '`!ping`', value: 'للفحص السريع ومعرفة سرعة اتصال البوت.', inline: false },
                { name: '`!server`', value: 'لعرض معلومات تفصيلية عن السيرفر الحالي.', inline: false },
                { name: '`!user`', value: 'لعرض معلومات حسابك الشخصي أو الشخص المذكور.', inline: false },
                { name: '`!say [الرسالة]`', value: 'ليقوم البوت بتكرار رسالتك بطريقة مرتبة.', inline: false }
            )
            .setFooter({ text: 'تم البرمجة بواسطة ياسين', iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        await message.reply({ embeds: [helpEmbed] });
    }

    // أمر معلومات السيرفر (!server)
    else if (command === '!server') {
        const { guild } = message;
        const serverEmbed = new EmbedBuilder()
            .setTitle(`📊 معلومات سيرفر: ${guild.name}`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .setColor('#f1c40f')
            .addFields(
                { name: '👑 صاحب السيرفر', value: `<@${guild.ownerId}>`, inline: true },
                { name: '👥 عدد الأعضاء', value: `${guild.memberCount} عضواً`, inline: true },
                { name: '📁 عدد الرومات', value: `${guild.channels.cache.size} قناة`, inline: true },
                { name: '📅 تاريخ إنشاء السيرفر', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: false }
            )
            .setTimestamp();

        await message.reply({ embeds: [serverEmbed] });
    }

    // أمر معلومات المستخدم (!user)
    else if (command === '!user') {
        const target = message.mentions.users.first() || message.author;
        const member = message.guild.members.cache.get(target.id);

        const userEmbed = new EmbedBuilder()
            .setTitle(`👤 معلومات المستخدم: ${target.tag}`)
            .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 512 }))
            .setColor('#e74c3c')
            .addFields(
                { name: '🆔 المعرف (ID)', value: target.id, inline: true },
                { name: '📅 تاريخ الانضمام للديسكورد', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
                { name: '📥 تاريخ الانضمام للسيرفر', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'غير معروف', inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [userEmbed] });
    }

    // أمر التكرار (!say)
    else if (command === '!say') {
        const textToSay = args.join(' ');
        if (!textToSay) return message.reply('❌ يرجى كتابة النص الذي تريد تكراره بعد الأمر!');
        
        await message.delete().catch(() => {});
        const sayEmbed = new EmbedBuilder()
            .setDescription(textToSay)
            .setColor('#2ecc71')
            .setFooter({ text: `بواسطة: ${message.author.tag}`, iconURL: message.author.displayAvatarURL() });

        await message.channel.send({ embeds: [sayEmbed] });
    }
});

// تسجيل دخول البوت باستخدام التوكن من إعدادات البيئة
client.login(process.env.TOKEN);