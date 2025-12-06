import { useEffect } from "react";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-json";

import { parseResponse } from "../utils/parse";

const convertBold = (line) =>
  line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/^(\*[^:\n]*:)\s*$/gm, '$1\n');


const Answers = ({ ans }) => {

  // ans = string (whole answer)
  const parsed = parseResponse(ans); // array of blocks

  useEffect(() => {
    Prism.highlightAll();
  }, [parsed]);

  return (
    <div className="p-4 text-zinc-300 whitespace-pre-wrap leading-7 text-xs" >
      {parsed.map((block, index) =>
        block.type === "code" ? (
          <pre
            key={index}
            className="rounded-lg p-4 bg-black overflow-auto my-4 shadow-md text-left"
          >
            <code className="language-javascript">
              {block.value}
            </code>
          </pre>
        ) : (
          <p
            key={index}
            className="my-3 text-left"
            dangerouslySetInnerHTML={{
              __html: convertBold(block.value),
            }}
          ></p>
        )
      )}
    </div>
  );
};

export default Answers;
