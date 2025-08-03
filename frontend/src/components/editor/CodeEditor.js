import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

const CodeEditor = ({ code, onChange, language = 'javascript' }) => {
  const extensions = [javascript()];

  return (
    <div className="h-full flex flex-col">
      <div className="bg-dark-700 px-4 py-2 border-b border-gray-600">
        <h3 className="text-sm font-medium text-gray-300">Code Editor</h3>
      </div>
      
      <div className="flex-1 overflow-hidden">
        <CodeMirror
          value={code}
          onChange={onChange}
          extensions={extensions}
          theme={oneDark}
          height="100%"
          className="h-full"
          options={{
            lineNumbers: true,
            foldGutter: true,
            gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
            lineWrapping: true,
            indentUnit: 2,
            tabSize: 2,
            mode: 'javascript',
            theme: 'one-dark'
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor; 