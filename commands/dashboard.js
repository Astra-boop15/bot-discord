const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  SlashCommandBuilder,
  StringSelectMenuBuilder
} = require('discord.js');
const { getLanguage, t } = require('../lib/language');

const PREFIX = '*ma';
const categories = {
  general: {
    fr: ['Démarrage rapide', '`*ma aide` — voir les commandes\n`*ma ping` — vérifier la latence\n`*ma dashboard` — ouvrir ce tableau de bord\n`*ma language fr` ou `*ma language en` — choisir la langue'],
    en: ['Getting started', '`*ma aide` — show commands\n`*ma ping` — check latency\n`*ma dashboard` — open this dashboard\n`*ma language fr` or `*ma language en` — choose a language']
  },
  moderation: {
    fr: ['Modération', '`*ma ban @membre raison` — bannir\n`*ma kick @membre raison` — expulser\n`*ma timeout @membre minutes raison` — appliquer un délai\n`*ma clear quantité` — supprimer des messages\n`*ma warn @membre raison` — avertir'],
    en: ['Moderation', '`*ma ban @member reason` — ban a member\n`*ma kick @member reason` — kick a member\n`*ma timeout @member minutes reason` — timeout a member\n`*ma clear amount` — delete messages\n`*ma warn @member reason` — warn a member']
  },
  tickets: {
    fr: ['Tickets de support', '`*ma ticket create` — ouvrir un ticket privé\n`*ma ticket close` — fermer le ticket courant\nClique sur le bouton ci-dessous pour en ouvrir un.\n\n**Administrateurs :** configure le panneau avec `/ticket setup` (salon requis).'],
    en: ['Support tickets', '`*ma ticket create` — open a private ticket\n`*ma ticket close` — close the current ticket\nUse the button below to open one.\n\n**Administrators:** configure the panel with `/ticket setup` (channel required).']
  },
  settings: {
    fr: ['Configuration', '`*ma language fr` — passer en français\n`*ma language en` — switch to English\nLa langue est enregistrée pour ce serveur.'],
    en: ['Settings', '`*ma language fr` — switch to French\n`*ma language en` — switch to English\nThe language is saved for this server.']
  }
};

const categoryOptions = (language, selected) => [
  { label: language === 'en' ? 'Getting started' : 'Démarrage', value: 'general', emoji: '✨', default: selected === 'general' },
  { label: language === 'en' ? 'Moderation' : 'Modération', value: 'moderation', emoji: '🛡️', default: selected === 'moderation' },
  { label: language === 'en' ? 'Support tickets' : 'Tickets de support', value: 'tickets', emoji: '🎫', default: selected === 'tickets' },
  { label: language === 'en' ? 'Settings' : 'Configuration', value: 'settings', emoji: '⚙️', default: selected === 'settings' }
];

function dashboardPayload(client, language, category = 'general', prefix = PREFIX, guildId = null) {
  const selectedCategory = categories[category] ? category : 'general';
  const [title, description] = categories[selectedCategory][language] || categories[selectedCategory].fr;
  const guild = guildId ? client.guilds.cache.get(guildId) : null;
  const ping = Number.isFinite(client.ws.ping) && client.ws.ping >= 0 ? `${Math.round(client.ws.ping)} ms` : '—';
  const memberCount = guild?.memberCount;
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`${t(language, 'dashboardTitle')} · ${title}`)
    .setDescription(`${t(language, 'dashboardDescription')}\n\n${language === 'en' ? `Use **${prefix}** followed by a command.` : `Écris **${prefix}** suivi d’une commande.`}\n\n${description}`)
    .addFields(
      { name: language === 'en' ? 'Bot status' : 'État du bot', value: language === 'en' ? 'Online' : 'En ligne', inline: true },
      { name: t(language, 'latency'), value: ping, inline: true },
      ...(Number.isInteger(memberCount) ? [{ name: language === 'en' ? 'Server members' : 'Membres du serveur', value: String(memberCount), inline: true }] : [])
    )
    .setFooter({ text: language === 'en' ? 'Choose a category or use a button below. You can also type the commands.' : 'Choisis une catégorie ou un bouton. Les commandes peuvent aussi être saisies.' })
    .setTimestamp();

  const selector = new StringSelectMenuBuilder()
    .setCustomId('dashboard:category')
    .setPlaceholder(language === 'en' ? 'Choose a command category' : 'Choisir une catégorie de commandes')
    .addOptions(categoryOptions(language, selectedCategory));
  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`dashboard:refresh:${selectedCategory}`)
      .setLabel(language === 'en' ? 'Refresh status' : 'Actualiser le statut')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('dashboard:help')
      .setLabel(language === 'en' ? 'Quick help' : 'Aide rapide')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('ticket:create')
      .setLabel(language === 'en' ? 'Create a ticket' : 'Créer un ticket')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('dashboard:ticket-setup')
      .setLabel(language === 'en' ? 'Ticket setup guide' : 'Guide de configuration')
      .setStyle(ButtonStyle.Secondary)
  );

  return { embeds: [embed], components: [new ActionRowBuilder().addComponents(selector), buttons] };
}

function dashboardHelpPayload(language) {
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(language === 'en' ? 'Quick help' : 'Aide rapide')
    .setDescription(language === 'en'
      ? 'Start every text command with `*ma`. You can also use the buttons and category menu on the dashboard.'
      : 'Commence chaque commande texte par `*ma`. Tu peux aussi utiliser les boutons et le menu du tableau de bord.')
    .addFields(
      { name: language === 'en' ? 'Everyday' : 'Au quotidien', value: '`*ma aide`\n`*ma ping`\n`*ma dashboard`', inline: true },
      { name: language === 'en' ? 'Tickets' : 'Tickets', value: '`*ma ticket create`\n`*ma ticket close`', inline: true },
      { name: language === 'en' ? 'Language' : 'Langue', value: '`*ma language fr`\n`*ma language en`', inline: true }
    );
  return { embeds: [embed], ephemeral: true };
}

function ticketSetupGuidePayload(language) {
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(language === 'en' ? 'Set up support tickets' : 'Configurer les tickets de support')
    .setDescription(language === 'en'
      ? 'An administrator with **Manage Server** should run `/ticket setup` and choose the public panel channel. The optional category and support role control where tickets are created and who can see them.'
      : 'Un administrateur avec la permission **Gérer le serveur** lance `/ticket setup` et choisit le salon du panneau. La catégorie et le rôle support sont facultatifs et déterminent où les tickets sont créés et qui peut les voir.')
    .addFields({
      name: language === 'en' ? 'Required bot permissions' : 'Permissions nécessaires au bot',
      value: 'Manage Channels · View Channel · Send Messages · Read Message History'
    }, {
      name: language === 'en' ? 'After setup' : 'Après la configuration',
      value: language === 'en' ? 'Members can use the panel button or `*ma ticket create`.' : 'Les membres peuvent utiliser le bouton du panneau ou `*ma ticket create`.'
    });
  return { embeds: [embed], ephemeral: true };
}

module.exports = {
  data: new SlashCommandBuilder().setName('dashboard').setDescription('Afficher le tableau de bord interactif'),
  async execute(interaction) {
    await interaction.reply({ ...dashboardPayload(interaction.client, getLanguage(interaction.guildId), 'general', PREFIX, interaction.guildId), ephemeral: true });
  },
  async executeMessage(message) {
    await message.reply(dashboardPayload(message.client, getLanguage(message.guildId), 'general', PREFIX, message.guildId));
  },
  dashboardPayload,
  dashboardHelpPayload,
  ticketSetupGuidePayload
};
