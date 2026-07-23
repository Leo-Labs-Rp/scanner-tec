import fs from "node:fs";
import path from "node:path";

const expectedColumns = [
  "id",
  "name",
  "slug",
  "category",
  "description",
  "price",
  "old_price",
  "image_url",
  "active",
  "featured",
  "stock_status",
  "created_at",
  "updated_at",
  "brand",
  "sku",
  "detail",
  "payment_note",
  "payment_info",
  "tags",
  "images",
  "most_viewed",
  "use_tags",
  "use",
  "specs",
  "youtube_url"
];

function splitSqlList(value) {
  const parts = [];
  let current = "";
  let inString = false;
  let bracketDepth = 0;
  let parenthesisDepth = 0;

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];

    if (character === "'") {
      current += character;

      if (inString && value[index + 1] === "'") {
        current += value[index + 1];
        index += 1;
        continue;
      }

      inString = !inString;
      continue;
    }

    if (!inString) {
      if (character === "[") bracketDepth += 1;
      if (character === "]") bracketDepth -= 1;
      if (character === "(") parenthesisDepth += 1;
      if (character === ")") parenthesisDepth -= 1;

      if (
        character === "," &&
        bracketDepth === 0 &&
        parenthesisDepth === 0
      ) {
        parts.push(current.trim());
        current = "";
        continue;
      }
    }

    current += character;
  }

  if (inString || bracketDepth !== 0 || parenthesisDepth !== 0) {
    throw new Error("SQL possui delimitadores nao balanceados.");
  }

  parts.push(current.trim());
  return parts;
}

function extractTuples(valuesSql) {
  const tuples = [];
  let inString = false;
  let depth = 0;
  let tupleStart = -1;

  for (let index = 0; index < valuesSql.length; index += 1) {
    const character = valuesSql[index];

    if (character === "'") {
      if (inString && valuesSql[index + 1] === "'") {
        index += 1;
        continue;
      }

      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (character === "(") {
      if (depth === 0) tupleStart = index + 1;
      depth += 1;
      continue;
    }

    if (character === ")") {
      depth -= 1;

      if (depth < 0) {
        throw new Error("SQL possui parenteses nao balanceados.");
      }

      if (depth === 0 && tupleStart >= 0) {
        tuples.push(valuesSql.slice(tupleStart, index));
        tupleStart = -1;
      }
    }
  }

  if (inString || depth !== 0) {
    throw new Error("SQL terminou com uma tupla ou string aberta.");
  }

  return tuples;
}

function parseSqlValue(token) {
  const trimmed = token.trim();

  if (/^null$/i.test(trimmed)) return null;
  if (/^true$/i.test(trimmed)) return true;
  if (/^false$/i.test(trimmed)) return false;

  const arrayMatch = trimmed.match(/^ARRAY\s*\[([\s\S]*)\]$/i);
  if (arrayMatch) {
    const body = arrayMatch[1].trim();
    return body ? splitSqlList(body).map(parseSqlValue) : [];
  }

  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }

  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }

  throw new Error(`Valor SQL nao suportado: ${trimmed.slice(0, 80)}`);
}

function extractInsert(sql) {
  const valuesMarker = /\)\s+VALUES\s+/i.exec(sql);
  if (!valuesMarker) {
    throw new Error("Comando INSERT INTO products ... VALUES nao encontrado.");
  }

  const header = sql.slice(0, valuesMarker.index + 1);
  const columnsStart = header.indexOf("(", header.indexOf('"products"'));
  const columnsSql = header.slice(columnsStart + 1, -1);
  const columns = Array.from(columnsSql.matchAll(/"([^"]+)"/g), (match) => match[1]);
  const valuesSql = sql
    .slice(valuesMarker.index + valuesMarker[0].length)
    .trim()
    .replace(/;\s*$/, "");

  return { columns, tuples: extractTuples(valuesSql) };
}

function validateColumns(columns) {
  if (
    columns.length !== expectedColumns.length ||
    columns.some((column, index) => column !== expectedColumns[index])
  ) {
    throw new Error(
      `Colunas inesperadas. Recebidas: ${columns.join(", ")}`
    );
  }
}

function normalizeProduct(row) {
  const product = { ...row };

  product.price = product.price === null ? null : Number(product.price);
  product.old_price =
    product.old_price === null ? null : Number(product.old_price);

  if (typeof product.specs === "string") {
    product.specs = JSON.parse(product.specs);
  }

  return product;
}

function validateProducts(products) {
  const ids = new Set(products.map((product) => product.id));
  const slugs = new Set(products.map((product) => product.slug));
  const activeCount = products.filter((product) => product.active).length;
  const inactiveCount = products.length - activeCount;

  if (products.length !== 72) {
    throw new Error(`Esperados 72 produtos, recebidos ${products.length}.`);
  }

  if (ids.size !== products.length || slugs.size !== products.length) {
    throw new Error("IDs ou slugs duplicados no dump de produtos.");
  }

  if (activeCount !== 68 || inactiveCount !== 4) {
    throw new Error(
      `Distribuicao esperada: 68 ativos/4 inativos; recebida: ${activeCount}/${inactiveCount}.`
    );
  }

  return { activeCount, inactiveCount };
}

const inputPath = process.argv[2];
const outputPath =
  process.argv[3] || path.resolve(process.cwd(), "src/lib/produtos_scannertec.json");

if (!inputPath) {
  console.error(
    "Uso: node scripts/generate-product-fallback.mjs <dump.sql> [saida.json]"
  );
  process.exit(1);
}

const sql = fs.readFileSync(path.resolve(inputPath), "utf8");
const { columns, tuples } = extractInsert(sql);
validateColumns(columns);

const products = tuples.map((tuple, rowIndex) => {
  const values = splitSqlList(tuple);

  if (values.length !== columns.length) {
    throw new Error(
      `Linha ${rowIndex + 1}: ${values.length} valores para ${columns.length} colunas.`
    );
  }

  return normalizeProduct(
    Object.fromEntries(
      columns.map((column, columnIndex) => [
        column,
        parseSqlValue(values[columnIndex])
      ])
    )
  );
});

const { activeCount, inactiveCount } = validateProducts(products);
fs.writeFileSync(
  path.resolve(outputPath),
  `${JSON.stringify(products, null, 2)}\n`,
  "utf8"
);

console.log(
  `Fallback gerado: ${products.length} produtos (${activeCount} ativos, ${inactiveCount} inativos).`
);
