const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, SlashCommandBuilder, StringSelectMenuBuilder } = require('discord.js');
const { getLanguage, t } = require('../lib/language');

const pages = {
  general: { fr: ['Commandes générales', '`*ma ping` — vérifier la latence\n`*ma aide` — afficher l’aide\n`*ma dashboard` — ouvrir ce tableau de bord\n`*ma language set fr|en` — choisir la langue'], en: ['General commands', '`*ma ping` — check latency\n`*ma aide` — show help\n`*ma dashboard` — open this dashboard\n`*ma language set fr|en` — choose server language'] },
  moderation: { fr: ['Modération', '`*ma ban membre raison` — bannir\n`*ma kick membre raison` — expulser\n`*ma timeout membre minutes raison` — appliquer un délai\n`*ma clear quantité` — supprimer des messages\n`*ma warn membre raison` — avertir'], en: ['Moderation', '`*ma ban member reason` — ban a member\n`*ma kick member reason` — kick a member\n`*ma timeout member minutes reason` — timeout a member\n`*ma clear amount` — delete messages\n`*ma warn member reason` — warn a member'] },
  tickets: { fr: ['Tickets', '`*ma ticket create` — ouvrir un ticket\n`*ma ticket close` — fermer le ticket courant\nLes administrateurs utilisent les boutons Discord pour configurer le panneau.'], en: ['Tickets', '`*ma ticket create` — open a ticket\n`*ma ticket close` — close the current ticket\nAdministrators use Discord buttons to configure the panel.'] },
  settings: { fr: ['Configuration', '`*ma language set fr` — Français\n`*ma language set en` — English (UK)'], en: ['Settings', '`*ma language set fr` — Français\n`*ma language set en` — English (UK)'] }
};

function dashboardPayload(client, language, category = 'general', prefix = '*ma') {
  const [title, description] = pages[category]?.[language] || pages.general[language];
  const embed = new EmbedBuilder().setColor(0x5865f2)
    .setTitle(`${t(language, 'dashboardTitle')} · ${title}`)
    .setDescription(`${t(language, 'dashboardDescription')}\n\nUtilise **${prefix}** suivi d’une commande.\n\n${description}`)
    .addFields(
      { name: t(language, 'online'), value: '🟢', inline: true },
      { name: t(language, 'latency'), value: `${Math.round(client.ws.ping)} ms`, inline: true }
    ).setFooter({ text: language === 'en' ? 'Astra Bot · accessible interface' : 'Astra Bot · interface accessible' }).setTimestamp();

  const select = new StringSelectMenuBuilder().setCustomId('dashboard:category')
    .setPlaceholder(language === 'en' ? 'Browse commands by category' : 'Parcourir les commandes par catégorie')
    .addOptions(
      { label: language === 'en' ? 'General' : 'Général', value: 'general', emoji: '✨', default: category === 'general' },
      { label: language === 'en' ? 'Moderation' : 'Modération', value: 'moderation', emoji: '🛡️', default: category === 'moderation' },
      { label: language === 'en' ? 'Tickets' : 'Tickets', value: 'tickets', emoji: '🎫', default: category === 'tickets' },
      { label: language === 'en' ? 'Settings' : 'Configuration', value: 'settings', emoji: '⚙️', default: category === 'settings' }
    );
  return { embeds: [embed], components: [
    new ActionRowBuilder().addComponents(select),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('dashboard:ping').setLabel(t(language, 'testLatency')).setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('dashboard:help').setLabel(t(language, 'viewCommands')).setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('ticket:create').setLabel(language === 'en' ? 'Create a ticket' : 'Créer un ticket').setStyle(ButtonStyle.Success)
    )
  ] };
}

module.exports = {
  data: new SlashCommandBuilder().setName('dashboard').setDescription('Afficher le tableau de bord interactif'),
  async execute(interaction) { await interaction.reply({ ...dashboardPayload(interaction.client, getLanguage(interaction.guildId)), ephemeral: true }); },
  async executeMessage(message) { await message.reply(dashboardPayload(message.client, getLanguage(message.guildId), 'general', '*ma')); },
  dashboardPayload
};
