/**
 * Marca WHOISCLEBS, "O Curioso": uma interrogação de olhos abertos com o ponto laranja, e o letreiro em caixa baixa.
 * Fonte única: `Wordmark.svelte` desenha estes paths no cabeçalho e no rodapé, `scripts/build-brand.mjs` gera
 * `static/brand/*` e `scripts/og-image.mjs` usa os dois nas imagens de compartilhamento.
 */
export const WORDMARK_VIEWBOX = '0 0 1240 256'
/** Interrogação (`fill-rule="evenodd"`: os olhos são vazados), num quadro de 256×256. */
export const SYMBOL_PATH = 'M96 168C96 132 109 117 132 106C151 97 161 91 161 77C161 64 152 54 135 54C118 54 109 65 107 83C105 107 90 122 63 122C36 122 20 106 20 81C20 38 64 7 127 7C193 7 232 36 232 79C232 114 209 132 181 144C164 151 157 157 157 168Z M43.4 81a9.6 16 0 1 0 19.2 0a9.6 16 0 1 0 -19.2 0Z M73.4 81a9.6 16 0 1 0 19.2 0a9.6 16 0 1 0 -19.2 0Z'
/** O ponto da interrogação, sempre em outra cor. */
export const SYMBOL_DOT = 'M94 216a32.5 32 0 1 0 65 0a32.5 32 0 1 0 -65 0Z'
/** Inclinação da interrogação dentro do quadro. */
export const SYMBOL_TRANSFORM = 'rotate(7 128 128)'
/** Letreiro: deslocamento do grupo e, por letra, o avanço horizontal e o path. */
export const LETTERS_TRANSFORM = 'translate(282 98)'
export const LETTERS: readonly (readonly [x: number, path: string])[] = [
  [0, 'M0 0H32L45 62L58 0H88L101 62L114 0H145L119 100H85L72 45L60 100H26Z'],
  [152, 'M0 -39H31V13C37 3 47 -3 61 -3Q94 -3 94 36V100H63V43Q63 24 49 24Q31 24 31 46V100H0Z'],
  [253, 'M0.5 50a52 52.5 0 1 0 104 0a52 52.5 0 1 0 -104 0ZM31.5 50a21 26 0 1 0 42 0a21 26 0 1 0 -42 0Z'],
  [365, 'M1 0H32V100H1Z M-1 -27a17.5 17.5 0 1 0 35 0a17.5 17.5 0 1 0 -35 0Z'],
  [404, 'M1 70L31 67Q34 81 49 81Q62 81 62 73C62 60 3 72 3 30C3 10 22 -3 46 -3C71 -3 88 8 91 28L62 32Q59 19 45 19Q33 19 33 27C33 39 92 28 92 69Q92 103 47 103Q7 103 1 70Z'],
  [505, 'M101 37L72 42Q68 24 53 24C24 24 24 76 53 76Q68 76 72 58L101 64C97 87 78 103 52 103C-17 103 -17 -3 52 -3Q93 -3 101 37Z'],
  [613, 'M0 -39H31V100H0Z'],
  [651, 'M101 59H31Q34 80 54 80Q67 80 73 69L100 74Q90 103 53 103C-18 103 -16 -3 52 -3Q104 -3 101 59ZM31 39H71Q69 20 52 20Q35 20 31 39Z'],
  [759, 'M0 -39H31V12Q41 -3 59 -3C118 -3 118 103 59 103Q39 103 30 87V100H0ZM29.5 50a21.5 26 0 1 0 43 0a21.5 26 0 1 0 -43 0Z'],
  [866, 'M1 70L31 67Q34 81 49 81Q62 81 62 73C62 60 3 72 3 30C3 10 22 -3 46 -3C71 -3 88 8 91 28L62 32Q59 19 45 19Q33 19 33 27C33 39 92 28 92 69Q92 103 47 103Q7 103 1 70Z'],
]
/** Continuação do letreiro no site das skills: a barra e "skills", com os mesmos desenhos de letra, um pouco menores. */
export const SKILLS_VIEWBOX = '0 0 1763 256'
export const SKILLS_SLASH = 'M1326 60H1351L1306 203H1281Z'
export const SKILLS_TRANSFORM = 'translate(1392 112.4) scale(.856)'
export const SKILLS_LETTERS: readonly (readonly [x: number, path: string])[] = [
  [0, 'M1 70L31 67Q34 81 49 81Q62 81 62 73C62 60 3 72 3 30C3 10 22 -3 46 -3C71 -3 88 8 91 28L62 32Q59 19 45 19Q33 19 33 27C33 39 92 28 92 69Q92 103 47 103Q7 103 1 70Z'],
  [99, 'M0 -39H31V36L61 0H98L62 40L100 100H63L41 62L31 73V100H0Z'],
  [205, 'M1 0H32V100H1Z M-1 -27a17.5 17.5 0 1 0 35 0a17.5 17.5 0 1 0 -35 0Z'],
  [244, 'M0 -39H31V100H0Z'],
  [282, 'M0 -39H31V100H0Z'],
  [320, 'M1 70L31 67Q34 81 49 81Q62 81 62 73C62 60 3 72 3 30C3 10 22 -3 46 -3C71 -3 88 8 91 28L62 32Q59 19 45 19Q33 19 33 27C33 39 92 28 92 69Q92 103 47 103Q7 103 1 70Z'],
]
/** Versão compacta para o favicon: olhos maiores, para ler em 16 px. */
export const ICON_PATH = 'M94 164C94 136 108 119 133 107Q159 95 159 78C159 49 115 48 111 82Q105 126 63 126Q16 126 16 81C16 37 63 7 127 7C193 7 232 36 232 79C232 137 160 133 160 164Z M35 81a11 20 0 1 0 22 0a11 20 0 1 0 -22 0Z M71 81a11 20 0 1 0 22 0a11 20 0 1 0 -22 0Z'
export const ICON_DOT = 'M94 216a33 33 0 1 0 66 0a33 33 0 1 0 -66 0Z'
