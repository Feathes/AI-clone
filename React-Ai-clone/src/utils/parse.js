// ⭐ Safety + Line-break rules
const applyLineBreakRules = (text = "") => {
    if (typeof text !== "string") return text;
    return text
        .replace(/^\*\s.+$/gm, (m) => m + "\n")
        .replace(/^\*\*.+\*\*.*$/gm, (m) => m + "\n")
        .replace(/^(\*[^:\n]*:)\s*$/gm, '$1\n');
};

// ⭐ Main Parser
export const parseResponse = (text) => {
    if (!text || typeof text !== "string") {
        console.error("❌ parseResponse received non-string:", text);
        return [];
    }

    const parts = text.split(/```/g);
    const blocks = [];

    for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 1) {
            blocks.push({ type: "code", value: parts[i].trim() });
        } else {
            const processed = applyLineBreakRules(parts[i]);
            const lines = processed.split("\n").filter(l => l.trim());

            lines.forEach(line => blocks.push({ type: "text", value: line }));
        }
    }

    return blocks;
};