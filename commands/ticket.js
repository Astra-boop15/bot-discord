const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const { getLanguage, t } = require('../lib/language');

const settingsPath = path.join(__dirname, '..', 'data', 'ticket-settings.json');
function readSettings() { try { return JSON.parse(fs.readFileSync(settingsPath, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') console.error(error); return {}; } }
function saveSettings(settings) { fs.mkdirSync(path.dirname(settingsPath), { recursive: true }); fs.writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`); }

function ticketText(language, key, ...args) {
  const messages = {
    fr: {
      setupDone: (channel) => `Le panneau de tickets a été envoyé dans ${channel}.`,
      setupOnlyPrefix: 'Utilise `*ma ticket create` pour ouvrir un ticket ou `*ma ticket close` pour fermer celui-ci.',
      notConfigured: 'Le système de tickets n’est pas configuré. Un administrateur doit utiliser `*ma ticket setup`.',
      alreadyOpen: (channel) => `Tu as déjà un ticket ouvert : ${channel}`,
      created: 'Ticket créé. Explique ta demande ici ; un membre du staff va t’aider.',
      createdReply: (channel) => `Ton ticket est prêt : ${channel}`,
      createFailed: 'Impossible de créer le ticket. Vérifie les permissions du bot.', closeButton: 'Fermer le ticket',
      notTicket: 'Cette commande doit être utilisée dans un ticket.', notOwner: 'Seul le créateur du ticket ou un membre du staff peut le fermer.',
      closed: 'Ticket fermé. Le créateur n’a plus accès à ce salon.', closedReply: 'Ticket fermé.'
    },
    en: {
      setupDone: (channel) => `The ticket panel was posted in ${channel}.`,
      setupOnlyPrefix: 'Use `*ma ticket create` to open a ticket or `*ma ticket close` to close it.',
      notConfigured: 'The ticket system is not configured. An administrator must use `*ma ticket setup`.',
      alreadyOpen: (channel) => `You already have an open ticket: ${channel}`,
      created: 'Ticket created. Describe your request here and a staff member will help you.',
      createdReply: (channel) => `Your ticket is ready: ${channel}`,
      createFailed: 'Could not create the ticket. Check the bot permissions.', closeButton: 'Close ticket',
      notTicket: 'This command must be used inside a ticket.', notOwner: 'Only the ticket creator or a staff member can close it.',
      closed: 'Ticket closed. The creator can no longer view this channel.', closedReply: 'Ticket closed.'
    }
  };
  const value = messages[language]?.[key] ?? messages.fr[key];
  return typeof value === 'function' ? value(...args) : value;
}

async function createTicket(guild, user) {
  const config = readSettings()[guild.id];
  if (!config) return { error: 'notConfigured' };
  const existing = guild.channels.cache.find((channel) => channel.type === ChannelType.GuildText && channel.topic?.includes(`ticket-owner:${user.id}`));
  if (existing) return { channel: existing, alreadyOpen: true };
  const botMember = guild.members.me;
  if (!botMember.permissions.has(PermissionFlagsBits.ManageChannels)) return { error: 'createFailed' };
  const safeName = user.username.toLowerByCase();
}
