const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}!`);
});

// نظام الترحيب بالأعضاء الجدد
client.on('guildMemberAdd', member => {
    const welcomeChannel = member.guild.channels.cache.find(channel => channel.name === 'welcome');
    if (!welcomeChannel) return;

    const embed = new EmbedBuilder()
        .setTitle('👋 عضو جديد انضم إلينا!')
        .setDescription(`أهلاً بك يا ${member} نورتنا وشرفتـنا!`)
        .setColor('#00ff00')
        .setThumbnail(member.user.displayAvatarURL());

    welcomeChannel.send({ embeds: [embed] });
});

client.on('messageCreate', message => {
    if (message.content === '!ping') {
        message.reply('Pong!');
    }
});

client.login(process.env.TOKEN);