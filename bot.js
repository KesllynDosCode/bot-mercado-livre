const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const axios = require('axios');

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const AFILIADO = process.env.AFILIADO;

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.once('ready', () => {
    console.log(`Bot online como ${client.user.tag}`);
    buscarOfertas();
});

async function buscarOfertas() {
    try {
        const response = await axios.get(
            "https://api.mercadolibre.com/sites/MLB/search?q=oferta"
        );

        const produtos = response.data.results.slice(0, 3);
        const channel = await client.channels.fetch(CHANNEL_ID);

        for (let produto of produtos) {
            if (produto.original_price && produto.original_price > produto.price) {

                const desconto = Math.round(
                    ((produto.original_price - produto.price) / produto.original_price) * 100
                );

                if (desconto >= 5) {

                    const embed = new EmbedBuilder()
                        .setTitle(`🔥 ACHADINHO IMPERDÍVEL`)
                        .setDescription(`**${produto.title}**`)
                        .setURL(AFILIADO + produto.permalink)
                        .setThumbnail(produto.thumbnail)
                        .addFields(
                            { name: "💰 Preço Antigo", value: `~~R$ ${produto.original_price}~~`, inline: true },
                            { name: "💸 Preço Atual", value: `R$ ${produto.price}`, inline: true },
                            { name: "🔥 Desconto", value: `${desconto}% OFF`, inline: true }
                          )
                    .setFooter({ text: "🛒 Compre pelo link e siga o Kesllyn!" })
                    .setColor(0xffd700)
                    .setTimestamp();
                    await channel.send({ embeds: [embed] });
                }
            }
        }

    } catch (error) {
        console.log(error);
    }
}

client.login(TOKEN);