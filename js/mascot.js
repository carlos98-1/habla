// Ruffles the red panda: drawn entirely in SVG, eyes always closed-style (no eyeballs).
// moods: happy | calm | sad | think | cheer | wow

const C = {
  ear: '#B4512A', earIn: '#FFF1E2', head: '#D9662F', headHi: '#E27A40',
  white: '#FFF8F1', tear: '#9B4122', ink: '#33201A', blush: '#F2998A', mouth: '#B5463A',
};

function eyes(mood) {
  const s = `stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round" fill="none"`;
  switch (mood) {
    case 'sad':
      return `<path d="M60 104 Q72 112 84 104" ${s}/><path d="M116 104 Q128 112 140 104" ${s}/>
              <path d="M58 88 L80 94" ${s} stroke-width="4"/><path d="M142 88 L120 94" ${s} stroke-width="4"/>`;
    case 'think':
      return `<path d="M60 102 Q72 92 84 102" ${s}/><path d="M118 104 L140 102" ${s}/>`;
    case 'cheer':
      return `<path d="M62 96 L80 104 L62 112" ${s}/><path d="M138 96 L120 104 L138 112" ${s}/>`;
    case 'calm':
      return `<path d="M60 104 Q72 99 84 104" ${s}/><path d="M116 104 Q128 99 140 104" ${s}/>`;
    case 'wow':
      return `<path d="M60 106 Q72 90 84 106" ${s}/><path d="M116 106 Q128 90 140 106" ${s}/>`;
    default: // happy
      return `<path d="M60 105 Q72 92 84 105" ${s}/><path d="M116 105 Q128 92 140 105" ${s}/>`;
  }
}

function mouth(mood) {
  const s = `stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round" fill="none"`;
  switch (mood) {
    case 'sad': return `<path d="M91 150 Q100 143 109 150" ${s}/>`;
    case 'think': return `<path d="M94 146 L108 144" ${s}/>`;
    case 'cheer':
    case 'wow':
      return `<path d="M88 140 Q100 140 112 140 Q110 158 100 158 Q90 158 88 140Z" fill="${C.mouth}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M93 152 Q100 148 107 152 Q104 157 100 157 Q96 157 93 152Z" fill="#F08C7E"/>`;
    default:
      return `<path d="M100 136 L100 141" ${s}/><path d="M88 140 Q94 150 100 141 Q106 150 112 140" ${s}/>`;
  }
}

// Returns the face group (viewBox 0 0 200 200), used by both the app mascot and the icon.
export function faceSVG(mood = 'happy') {
  return `
  <g class="ear ear-l"><ellipse cx="50" cy="56" rx="31" ry="33" transform="rotate(-22 50 56)" fill="${C.ear}"/>
    <ellipse cx="53" cy="61" rx="17" ry="20" transform="rotate(-22 53 61)" fill="${C.earIn}"/></g>
  <g class="ear ear-r"><ellipse cx="150" cy="56" rx="31" ry="33" transform="rotate(22 150 56)" fill="${C.ear}"/>
    <ellipse cx="147" cy="61" rx="17" ry="20" transform="rotate(22 147 61)" fill="${C.earIn}"/></g>
  <ellipse cx="100" cy="112" rx="80" ry="66" fill="${C.head}"/>
  <ellipse cx="100" cy="86" rx="46" ry="26" fill="${C.headHi}" opacity=".55"/>
  <ellipse cx="71" cy="82" rx="13" ry="8.5" fill="${C.white}"/>
  <ellipse cx="129" cy="82" rx="13" ry="8.5" fill="${C.white}"/>
  <path d="M26 126 Q30 100 56 112 Q70 120 76 138 Q86 128 100 128 Q114 128 124 138 Q130 120 144 112 Q170 100 174 126 Q172 160 136 172 Q100 182 64 172 Q28 160 26 126Z" fill="${C.white}"/>
  <path d="M80 118 Q80 134 72 150" stroke="${C.tear}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>
  <path d="M120 118 Q120 134 128 150" stroke="${C.tear}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>
  <ellipse cx="54" cy="130" rx="10" ry="6" fill="${C.blush}" opacity=".7"/>
  <ellipse cx="146" cy="130" rx="10" ry="6" fill="${C.blush}" opacity=".7"/>
  <g class="eyes">${eyes(mood)}</g>
  <path d="M89 124 Q100 119 111 124 Q107 135 100 137 Q93 135 89 124Z" fill="${C.ink}"/>
  <ellipse cx="96" cy="124" rx="4" ry="2" fill="#fff" opacity=".35"/>
  ${mouth(mood)}`;
}

export function ruffles(mood = 'happy', size = 120, cls = '') {
  return `<svg class="ruffles ${cls} mood-${mood}" width="${size}" height="${size}" viewBox="0 0 200 200" aria-label="Ruffles the red panda" role="img">
    <g class="ruffles-body">${faceSVG(mood)}</g></svg>`;
}

// Ruffles with a speech bubble beside him (used for tips and feedback).
export function rufflesSays(text, mood = 'happy', size = 72) {
  return `<div class="says">${ruffles(mood, size, 'bob')}<div class="bubble">${text}</div></div>`;
}

// App icon: Ruffles' face inside a speech bubble.
export function iconSVG(size = 512, maskable = false) {
  const pad = maskable ? 0.14 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F08A4B"/><stop offset="1" stop-color="#E0652E"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(256 256) scale(${1 - pad}) translate(-256 -256)">
    <path d="M86 150 Q86 92 144 92 L368 92 Q426 92 426 150 L426 330 Q426 388 368 388 L200 388 L128 448 L140 388 L144 388 Q86 388 86 330Z" fill="#FFF8F1"/>
    <g transform="translate(106 88) scale(1.5)">${faceSVG('happy')}</g>
  </g></svg>`;
}
