import {
  getLocalizedValue,
  normalizeTableRows,
} from "../../utils/courseHelpers";

const BlockRenderer = ({ block, lang = "en" }) => {
  const renderBlock = () => {
    switch (block.type) {
      case "heading": {
        const level = block.level || 1;
        const Tag = `h${Math.min(Math.max(level, 1), 6)}`;
        const sizeClasses = {
          1: "text-3xl",
          2: "text-2xl",
          3: "text-xl",
          4: "text-lg",
          5: "text-base",
          6: "text-sm",
        };
        return (
          <Tag
            dir={lang === "ar" && "rtl"}
            className={`font-display font-semibold ${sizeClasses[level] || sizeClasses[1]} ${lang === "ar" && "text-right"}`}
          >
            {getLocalizedValue(block.text, lang)}
          </Tag>
        );
      }

      case "paragraph": {
        const text = getLocalizedValue(block.text, lang);
        if (!text) return null;
        return (
          <p
            dir={lang === "ar" && "rtl"}
            className={`leading-relaxed text-brand-muted ${lang === "ar" && "text-right "}`}
          >
            {text.split("\n").map((line, idx) => (
              <span key={idx}>
                {line}
                {idx < text.split("\n").length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      }

      case "text": {
        const text = getLocalizedValue(block.text || block.content, lang);
        if (!text) return null;
        return (
          <p
            dir={lang === "ar" && "rtl"}
            className={`leading-relaxed text-brand-muted ${lang === "ar" && "text-right "}`}
          >
            {text}
          </p>
        );
      }

      case "list": {
        const items = block.items?.[lang] || block.items?.en || [];
        if (items.length === 0) return null;
        return (
          <ul
            dir={lang === "ar" && "rtl"}
            className={`list-disc space-y-2 pl-6 marker:text-brand-emerald ${lang === "ar" && "text-right"}`}
          >
            {items.map((item, idx) => (
              <li key={idx} className="text-brand-muted">
                {item}
              </li>
            ))}
          </ul>
        );
      }

      case "table": {
        const headers = block.headers?.[lang] || block.headers?.en || [];
        const rows = normalizeTableRows(block.rows?.[lang] || block.rows?.en);
        if (headers.length === 0 && rows.length === 0) return null;
        return (
          <div
            dir={lang === "ar" && "rtl"}
            className={`overflow-x-auto rounded-lg border border-brand-border ${lang === "ar" && "text-right"}`}
          >
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b border-brand-border bg-white/5">
                  {headers.map((header, idx) => (
                    <th
                      key={idx}
                      className={`px-4 py-3 text-sm font-medium text-brand-gold ${lang !== "ar" && "text-left"}`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="border-b border-brand-border last:border-0"
                  >
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className="px-4 py-3 text-sm text-brand-muted"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case "image": {
        if (!block.url) return null;
        return (
          <figure className="space-y-2">
            <img
              src={block.url}
              alt={getLocalizedValue(block.caption, lang)}
              className="w-full rounded-lg object-cover"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            {block.caption && (
              <figcaption className="text-center text-sm text-brand-muted italic">
                {getLocalizedValue(block.caption, lang)}
              </figcaption>
            )}
          </figure>
        );
      }

      default:
        return null;
    }
  };
  return <div className="block-renderer">{renderBlock()}</div>;
};

export default BlockRenderer;
