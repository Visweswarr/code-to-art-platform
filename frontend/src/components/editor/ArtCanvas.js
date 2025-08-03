import React, { useEffect, useRef } from 'react';
import p5 from 'p5';

const ArtCanvas = ({ code }) => {
  const canvasRef = useRef(null);
  const p5InstanceRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current && code) {
      // Remove previous p5 instance
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove();
      }

      try {
        // Create new p5 instance with the code
        const sketch = (p) => {
          // Make p5 functions globally available
          window.p5 = p;
          
          // Execute the user's code
          try {
            // Create a function from the code string
            const userCode = new Function('p', `
              const createCanvas = (w, h) => p.createCanvas(w, h);
              const background = (c) => p.background(c);
              const fill = (c) => p.fill(c);
              const stroke = (c) => p.stroke(c);
              const noStroke = () => p.noStroke();
              const noFill = () => p.noFill();
              const ellipse = (x, y, w, h) => p.ellipse(x, y, w, h);
              const rect = (x, y, w, h) => p.rect(x, y, w, h);
              const line = (x1, y1, x2, y2) => p.line(x1, y1, x2, y2);
              const triangle = (x1, y1, x2, y2, x3, y3) => p.triangle(x1, y1, x2, y2, x3, y3);
              const text = (str, x, y) => p.text(str, x, y);
              const textSize = (size) => p.textSize(size);
              const textAlign = (align) => p.textAlign(align);
              const random = (min, max) => p.random(min, max);
              const map = (value, start1, stop1, start2, stop2) => p.map(value, start1, stop1, start2, stop2);
              const mouseX = () => p.mouseX;
              const mouseY = () => p.mouseY;
              const width = () => p.width;
              const height = () => p.height;
              const frameCount = () => p.frameCount;
              
              ${code}
            `);
            
            userCode(p);
          } catch (error) {
            console.error('Code execution error:', error);
            // Display error on canvas
            p.setup = () => {
              p.createCanvas(400, 400);
              p.background(255);
              p.fill(255, 0, 0);
              p.textSize(16);
              p.textAlign(p.CENTER);
              p.text('Code Error:', 200, 180);
              p.text(error.message, 200, 200);
            };
          }
        };

        // Create new p5 instance
        p5InstanceRef.current = new p5(sketch, canvasRef.current);
      } catch (error) {
        console.error('P5 initialization error:', error);
      }
    }

    // Cleanup function
    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove();
      }
    };
  }, [code]);

  return (
    <div className="h-full flex flex-col">
      <div className="bg-gray-100 px-4 py-2 border-b border-gray-300">
        <h3 className="text-sm font-medium text-gray-700">Art Canvas</h3>
      </div>
      
      <div className="flex-1 bg-white flex items-center justify-center p-4">
        <div ref={canvasRef} className="border border-gray-300 rounded-lg overflow-hidden" />
      </div>
    </div>
  );
};

export default ArtCanvas; 