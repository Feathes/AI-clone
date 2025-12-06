import React, { useEffect, useRef, useState } from "react";
import { URL } from "./Constant";
import Answers from "./Component/Answers";

const App = () => {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState([]);
  const answerRefs = useRef([]);


  const formatChatForGemini = (chat) => {
  const arr = [];

  chat.forEach((c) => {
    arr.push({
      role: "user",
      parts: [{ text: c.question }],
    });

    arr.push({
      role: "model",
      parts: [{ text: c.answer }],
    });
  });

  return arr;
};


 const handleSubmit = async () => {
  if (!question.trim()) return;

  setLoading(true);

  // 1. Load old chat as Gemini format
  const history = formatChatForGemini(chat);

  // 2. Add latest user message
  history.push({
    role: "user",
    parts: [{ text: question }],
  });

  // 3. Send full conversation
  const response = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: history }),
  });

  const data = await response.json();

  let answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  const entry = {
    id: Date.now(),
    question,
    answer,
  };

  // 4. Save chat
  setChat((prev) => {
    const updated = [...prev, entry];
    localStorage.setItem("chat", JSON.stringify(updated));
    return updated;
  });

  setQuestion("");
  setLoading(false);
};


  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("chat")) || [];
    setChat(saved);
  }, []);

  const scrollToAnswer = (index) => {
    answerRefs.current[index]?.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const clearstorage = () => {
    localStorage.clear();
    setChat([]);
  };

  const isenter = (event) => {
    if (event.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="grid grid-cols-5 h-screen text-center">
      <div className="col-span-1 bg-zinc-700 h-screen text-white overflow-y-scroll">
        <h1 className="flex my-2  justify-between px-3">
          <span>Recent</span>
          <i
            className="ri-delete-bin-line cursor-pointer"
            onClick={clearstorage}
          ></i>
        </h1>
        {[...chat].reverse().map((item, index) => (
          <div
            className="flex-col flex"
            onClick={() => scrollToAnswer(chat.length - 1 - index)} 
            
          >
            <a
              className="text-zinc-400 text-left p-2 my-1 cursor-pointer whitespace-nowrap text-ellipsis overflow-hidden text-xs hover:bg-zinc-600"
              href={`#${question}`}
            >
              {item.question}
            </a>
          </div>
        ))}
      </div>
      <div className="col-span-4 h-screen flex flex-col">
        <div className="flex-1 overflow-y-auto p-8 bg-zinc-800 text-white">
          {chat.map((item, index) => (
            <div
              key={item.id}
              className="my-8"
              ref={
                (answerRefs.current[index] =
                  answerRefs.current[index] || React.createRef())
              }
            >
              <div className="flex justify-end text-wrap">
                <h1 className="bg-zinc-700 w-50 h-auto py-4 px-2 ml-5  my-7 rounded-b-3xl rounded-tl-3xl  wrap-break-word">
                  {item.question}
                </h1>
              </div>

              <div className="p-6 bg-zinc-900 rounded-xl" id={question}>
                <Answers ans={item.answer} />
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-center items-center">
              <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        <div className="p-3 bg-zinc-900 flex justify-center">
          <div className="w-[70%] flex items-end gap-2 bg-gray-200 px-3 py-2 rounded-3xl border border-amber-400">
            {/* AUTO-EXPAND INPUT (textarea but looks like input) */}
            <textarea
              rows={1}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = e.target.scrollHeight + "px";
              }}
              onKeyDown={isenter}
              placeholder="Type your message here..."
              className="
      px-4
      py-2
        flex-1
        text-black
        text-[14px]
        h-auto
        max-h-40
        outline-none
        resize-none
        overflow-hidden
        leading-tight
      "
            ></textarea>

            {/* SEND BUTTON */}
            <button
              onClick={handleSubmit}
              className="px-4 py-1 bg-white rounded-full text-black text-sm shadow"
            >
              Ask
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
