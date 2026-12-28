import React, { useEffect, useRef, useState } from 'react';

const ASCII_CHARS = '01+-*/#@&%$ABCDEFGHIJKLMNOPQRSTUVWXYZ ';

const generateAsciiRow = (width) => {
  let row = '';
  for (let i = 0; i < width; i += 1) {
    row += ASCII_CHARS[Math.floor(Math.random() * ASCII_CHARS.length)];
  }
  return row;
};

const AsciiBackground = () => {
  const containerRef = useRef(null);
  const rowsRef = useRef([]);
  const colsRef = useRef(120);
  const [gridText, setGridText] = useState('');

  useEffect(() => {
    const computeDimensions = () => {
      const el = containerRef.current;
      let charWidth = 8.4;
      let charHeight = 14;

      if (el) {
        const computed = getComputedStyle(el);
        const fontSize = parseFloat(computed.fontSize) || 14;
        const lineHeight = parseFloat(computed.lineHeight);
        charWidth = fontSize * 0.6;
        charHeight = lineHeight > 0 ? lineHeight : fontSize;
      }

      const numCols = Math.ceil(window.innerWidth / charWidth) + 12;
      const numRows = Math.ceil(window.innerHeight / charHeight) + 12;
      colsRef.current = numCols;

      const nextRows = new Array(numRows);
      for (let r = 0; r < numRows; r += 1) {
        nextRows[r] = generateAsciiRow(numCols);
      }
      rowsRef.current = nextRows;
      setGridText(nextRows.join('\n'));
    };

    computeDimensions();
    window.addEventListener('resize', computeDimensions);

    const isSuspended = () =>
      document.hidden || document.documentElement?.dataset?.sokkaHomeSuspended === '1';

    let interval = 0;
    const startLoop = () => {
      if (interval || isSuspended()) return;
      interval = window.setInterval(() => {
        if (isSuspended() || rowsRef.current.length === 0) return;
        const nextRows = rowsRef.current.slice(1);
        nextRows.push(generateAsciiRow(colsRef.current));
        rowsRef.current = nextRows;
        setGridText(nextRows.join('\n'));
      }, 220);
    };

    const syncVisibility = () => {
      if (isSuspended()) {
        if (interval) {
          window.clearInterval(interval);
          interval = 0;
        }
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener('visibilitychange', syncVisibility);
    window.addEventListener('sokka:visibility-change', syncVisibility);

    return () => {
      if (interval) window.clearInterval(interval);
      window.removeEventListener('resize', computeDimensions);
      document.removeEventListener('visibilitychange', syncVisibility);
      window.removeEventListener('sokka:visibility-change', syncVisibility);
    };
  }, []);

  return (
    <div ref={containerRef} className="ascii-background">
      <pre>{gridText}</pre>
    </div>
  );
};

export default AsciiBackground;
