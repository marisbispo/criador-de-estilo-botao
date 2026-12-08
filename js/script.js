const controles = document.getElementById('controles');
const btn = document.querySelector('.btn');
const css = document.querySelector('.css');
const copiarBtn = document.getElementById('copiar-css');
const resetBtn = document.getElementById('reset-btn');

const STORAGE_KEY = 'buttonCreatorStyles';

const handleStyle = {
  element: btn,
  text(value) {
    this.element.innerText = value || 'Clique';
  },
  color(value) {
    this.element.style.color = value;
  },
  backgroundColor(value) {
    this.element.style.backgroundColor = value;
  },
  height(value) {
    this.element.style.height = value + 'px';
    atualizarBadge('height', value + 'px');
  },
  width(value) {
    this.element.style.width = value + 'px';
    atualizarBadge('width', value + 'px');
  },
  border(value) {
    this.element.style.border = value;
  },
  borderRadius(value) {
    this.element.style.borderRadius = value + 'px';
    atualizarBadge('borderRadius', value + 'px');
  },
  fontFamily(value) {
    this.element.style.fontFamily = value;
  },
  fontSize(value) {
    this.element.style.fontSize = value ? value + 'px' : '';
  },
  cursor(value) {
    this.element.style.cursor = value;
  },
};

function atualizarBadge(campo, textoValor) {
  const badge = document.getElementById(`${campo}-valor`);
  if (badge) badge.textContent = textoValor;
}

function handleChange(event) {
  const { name, value } = event.target;
  if (!handleStyle[name]) return;

  handleStyle[name](value);
  salvarEstado();
  showCss();
}

function salvarEstado() {
  const estado = {};
  Object.keys(handleStyle).forEach((chave) => {
    if (chave !== 'element' && controles.elements[chave]) {
      estado[chave] = controles.elements[chave].value;
    }
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

function carregarEstado() {
  const salvo = localStorage.getItem(STORAGE_KEY);
  if (!salvo) return;

  try {
    const estado = JSON.parse(salvo);
    Object.entries(estado).forEach(([chave, valor]) => {
      if (handleStyle[chave] && controles.elements[chave]) {
        controles.elements[chave].value = valor;
        handleStyle[chave](valor);
      }
    });
  } catch (erro) {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function formatarLinhaCss(regra) {
  const [propBruta, ...resto] = regra.split(':');
  if (!propBruta || resto.length === 0) {
    return `<span class="css-linha">${regra};</span>`;
  }

  const propriedade = propBruta.trim();
  const valorCompleto = resto.join(':').trim();

  const valorColorido = valorCompleto
    .split(/\s+/)
    .map((parte) => {
      const matchUnidade = parte.match(/^(-?\d+(?:\.\d+)?)(px|rem|em|%|vh|vw)?$/i);
      if (matchUnidade) {
        const [, numero, unidade = ''] = matchUnidade;
        return (
          `<span class="css-numero">${numero}</span>` +
          (unidade ? `<span class="css-unidade">${unidade}</span>` : '')
        );
      }
      return `<span class="css-valor">${parte}</span>`;
    })
    .join(' ');

  return (
    `<span class="css-linha">` +
    `<span class="css-prop">${propriedade}</span>` +
    `<span class="css-pont">:</span> ` +
    `${valorColorido}` +
    `<span class="css-pont">;</span>` +
    `</span>`
  );
}

function showCss() {
  const regras = btn.style.cssText
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);

  if (!regras.length) {
    css.innerHTML = '<span class="css-comentario">/* Altere os controles para gerar o CSS */</span>';
    return;
  }

  const abertura =
    `<span class="css-linha">` +
    `<span class="css-seletor">.botao</span> ` +
    `<span class="css-pont">{</span>` +
    `</span>`;

  const corpo = regras
    .map((regra) => formatarLinhaCss(regra).replace('<span class="css-linha">', '<span class="css-linha css-indent">'))
    .join('');

  const fechamento =
    `<span class="css-linha">` +
    `<span class="css-pont">}</span>` +
    `</span>`;

  css.innerHTML = abertura + corpo + fechamento;
}

controles.addEventListener('input', handleChange);
controles.addEventListener('change', handleChange);

if (copiarBtn) {
  copiarBtn.addEventListener('click', async () => {
    const textoCss = btn.style.cssText
      .split(';')
      .map((item) => item.trim())
      .filter(Boolean)
      .join(';\n  ');

    if (!textoCss) return;

    const blocoFinal = `.btn {\n  ${textoCss};\n}`;
    await navigator.clipboard.writeText(blocoFinal);
    copiarBtn.textContent = 'Copiado!';
    setTimeout(() => {
      copiarBtn.textContent = 'Copiar CSS';
    }, 1500);
  });
}

if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    controles.reset();
    btn.removeAttribute('style');
    Object.keys(handleStyle).forEach((chave) => {
      if (chave !== 'element' && controles.elements[chave]) {
        handleStyle[chave](controles.elements[chave].value);
      }
    });
    showCss();
  });
}

carregarEstado();
showCss();