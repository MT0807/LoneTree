// Load only after the learner enables the 3D exercise.
const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
uniform vec2 rotation;
varying vec3 n;
vec3 turn(vec3 p) {
  float a = cos(rotation.x), b = sin(rotation.x);
  float c = cos(rotation.y), d = sin(rotation.y);
  vec3 q = vec3(a*p.x+b*p.z,p.y,-b*p.x+a*p.z);
  return vec3(q.x,c*q.y-d*q.z,d*q.y+c*q.z);
}
void main() {
  vec3 p = turn(position);
  n = turn(normal);
  gl_Position = vec4(p.x*.8,p.y*1.1,p.z*.6,1.0-p.z*.22);
}`;
const fragmentSource = `
precision mediump float;
varying vec3 n;
uniform vec3 color;
uniform float light;
void main() {
  float lambert = max(0.0, dot(normalize(n), normalize(vec3(.4,.8,-1.0))));
  gl_FragColor = vec4(color*(.32+light*lambert),1.0);
}`;

export function createRenderer(canvas) {
  const gl=canvas.getContext('webgl');
  if (!gl) throw Error('WebGL unavailable');
  function shader(type,source) {
    const handle=gl.createShader(type);
    gl.shaderSource(handle,source);
    gl.compileShader(handle);
    if (!gl.getShaderParameter(handle,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(handle));
    return handle;
  }
  const vertex=shader(gl.VERTEX_SHADER,vertexSource), fragment=shader(gl.FRAGMENT_SHADER,fragmentSource);
  const program=gl.createProgram();
  gl.attachShader(program,vertex);
  gl.attachShader(program,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const points=[];
  for (let axis=0;axis<3;axis++) {
    for (const face of [-1,1]) {
      for (const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
        const p=[0,0,0], n=[0,0,0];
        p[axis]=face; p[(axis+1)%3]=x; p[(axis+2)%3]=y; n[axis]=face;
        points.push(...p.map(value=>value*.47),...n);
      }
    }
  }
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  for (const [name,offset] of [['position',0],['normal',12]]) {
    const location=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,3,gl.FLOAT,false,24,offset);
  }
  const rotation=gl.getUniformLocation(program,'rotation'), light=gl.getUniformLocation(program,'light'), color=gl.getUniformLocation(program,'color');
  gl.enable(gl.DEPTH_TEST);
  return {
    draw({yaw,pitch,light:intensity,material}) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(.91,.91,.88,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(rotation,Number(yaw)*Math.PI/180,Number(pitch)*Math.PI/180);
      gl.uniform1f(light,Number(intensity)/100);
      gl.uniform3fv(color,{stone:[.85,.78,.6],ink:[.34,.54,.39],clay:[.95,.55,.39]}[material]);
      gl.drawArrays(gl.TRIANGLES,0,36);
    },
    dispose() {
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
    },
  };
}
