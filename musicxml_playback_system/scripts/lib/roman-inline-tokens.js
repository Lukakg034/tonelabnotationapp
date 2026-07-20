const ROMAN_TOKEN_REGEX = /\[rn:([^\]]+)\]/g;

function appendTextNode(target, value) {
  if (!value) {
    return;
  }
  target.appendChild(document.createTextNode(value));
}

function parseTokenBody(body) {
  const data = {};
  const pairs = String(body || "")
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  pairs.forEach((pair) => {
    const separatorIndex = pair.indexOf("=");
    if (separatorIndex <= 0) {
      return;
    }
    const key = pair.slice(0, separatorIndex).trim();
    const value = pair.slice(separatorIndex + 1).trim();
    if (!key || !value) {
      return;
    }
    data[key] = value;
  });

  const figures = typeof data.fig === "string"
    ? data.fig
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const fn = typeof data.fn === "string" ? data.fn.trim() : "";
  if (!fn && figures.length === 0) {
    return null;
  }

  return {
    fn,
    figures
  };
}

export function formatFigureSymbol(figure) {
  const value = String(figure || "");
  if (!value) {
    return "";
  }

  if (value.startsWith("#")) {
    return `♯${value.slice(1)}`;
  }
  if (value.startsWith("b")) {
    return `♭${value.slice(1)}`;
  }
  if (value.startsWith("n")) {
    return `♮${value.slice(1)}`;
  }
  return value;
}

export function createRomanNumeralNode(config = {}) {
  const tokenRoot = document.createElement("span");
  const hasFn = typeof config.fn === "string" && config.fn;
  tokenRoot.className = hasFn ? "rn rn--with-fn" : "rn rn--fig-only";

  if (hasFn) {
    const labelNode = document.createElement("span");
    labelNode.className = "rn-label";
    labelNode.textContent = config.fn;
    tokenRoot.appendChild(labelNode);
  }

  if (Array.isArray(config.figures) && config.figures.length) {
    const figuresNode = document.createElement("span");
    figuresNode.className = "rn-figures";
    config.figures.forEach((figure) => {
      const lineNode = document.createElement("span");
      lineNode.className = "rn-figure";
      lineNode.textContent = formatFigureSymbol(figure);
      figuresNode.appendChild(lineNode);
    });
    tokenRoot.appendChild(figuresNode);
  }

  return tokenRoot;
}

export function parseInlineTokens(text) {
  const fragment = document.createDocumentFragment();
  const source = String(text || "");
  let cursor = 0;
  ROMAN_TOKEN_REGEX.lastIndex = 0;
  let match = ROMAN_TOKEN_REGEX.exec(source);

  while (match) {
    const [rawToken, body] = match;
    const tokenStart = match.index;
    const tokenEnd = tokenStart + rawToken.length;

    if (tokenStart > cursor) {
      appendTextNode(fragment, source.slice(cursor, tokenStart));
    }

    const parsedToken = parseTokenBody(body);
    if (parsedToken) {
      fragment.appendChild(createRomanNumeralNode(parsedToken));
    } else {
      appendTextNode(fragment, rawToken);
    }

    cursor = tokenEnd;
    match = ROMAN_TOKEN_REGEX.exec(source);
  }

  if (cursor < source.length) {
    appendTextNode(fragment, source.slice(cursor));
  }

  return fragment;
}

export function setInlineTokenContent(targetNode, text) {
  if (!targetNode) {
    return;
  }
  targetNode.textContent = "";
  targetNode.appendChild(parseInlineTokens(text));
}
