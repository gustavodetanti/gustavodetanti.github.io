(()=>{var E="image_f68471f9.jpg",r=document.querySelector("#canvas"),e=r.getContext("webgl",{alpha:!1,antialias:!0});if(!e)throw new Error("WebGL no disponible");var T=`

attribute vec2 position;
attribute vec2 uv;

varying vec2 vUv;

void main() {

    vUv = uv;

    gl_Position = vec4(position, 0.0, 1.0);
}

`,g=`

precision highp float;

uniform sampler2D image;

uniform float time;
uniform float intensity;
uniform float scale;
uniform float speed;

uniform float octaves;
uniform float persistence;
uniform float lacunarity;

varying vec2 vUv;


// ------------------------------------------
// HASH
// ------------------------------------------

vec2 hash(vec2 p) {

    p = vec2(
        dot(p, vec2(127.1, 311.7)),
        dot(p, vec2(269.5, 183.3))
    );

    return -1.0 + 2.0 * fract(
        sin(p) * 43758.5453
    );
}


// ------------------------------------------
// PERLIN NOISE 2D
// ------------------------------------------

float noise(vec2 p) {

    vec2 i = floor(p);
    vec2 f = fract(p);

    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = dot(hash(i), f);

    float b = dot(
        hash(i + vec2(1.0, 0.0)),
        f - vec2(1.0, 0.0)
    );

    float c = dot(
        hash(i + vec2(0.0, 1.0)),
        f - vec2(0.0, 1.0)
    );

    float d = dot(
        hash(i + vec2(1.0, 1.0)),
        f - vec2(1.0, 1.0)
    );

    return mix(
        mix(a, b, u.x),
        mix(c, d, u.x),
        u.y
    );
}


// ------------------------------------------
// FRACTAL BROWNIAN MOTION
// ------------------------------------------

float fbm(vec2 p, float t) {

    float value = 0.0;

    float amplitude = 1.0;
    float frequency = 1.0;

    float total = 0.0;

    // Velocidades diferentes por octava
    vec2 velocities[6];

    velocities[0] = vec2(0.20, 0.13);
    velocities[1] = vec2(-0.15, 0.30);
    velocities[2] = vec2(0.35, -0.12);
    velocities[3] = vec2(-0.22, -0.28);
    velocities[4] = vec2(0.12, 0.40);
    velocities[5] = vec2(-0.38, 0.17);

    for (int i = 0; i < 6; i++) {

        if (float(i) >= octaves) break;

        vec2 offset = velocities[i] * t;

        value += amplitude * noise(
            p * frequency + offset
        );

        total += amplitude;

        amplitude *= persistence;
        frequency *= lacunarity;
    }

    return value / total;
}


// ------------------------------------------
// MAIN
// ------------------------------------------

void main() {

    vec2 uv = vUv;

    float t = time * speed;

    vec2 p = uv * scale;

    // Dos campos independientes de fBm
    float nx = fbm(p, t);

    float ny = fbm(
        p + vec2(5.2, 8.3),
        t * 0.85
    );

    // Segunda capa de deformaci\xF3n
    float detailX = fbm(
        p * 1.8 + vec2(12.4, 3.7),
        t * 1.3
    );

    float detailY = fbm(
        p * 1.8 + vec2(7.1, 15.2),
        t * 0.7
    );

    // Composici\xF3n de campos
    vec2 displacement;

    displacement.x = nx * 0.75 + detailX * 0.25;

    displacement.y = ny * 0.75 + detailY * 0.25;

    // Desplazamiento final
    uv += displacement * intensity;

    // L\xEDmites de textura
    uv = clamp(uv, 0.001, 0.999);

    gl_FragColor = texture2D(image, uv);
}

`;function l(t,n){let i=e.createShader(t);if(e.shaderSource(i,n),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(i));return i}var a=e.createProgram();e.attachShader(a,l(e.VERTEX_SHADER,T));e.attachShader(a,l(e.FRAGMENT_SHADER,g));e.linkProgram(a);if(!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a));e.useProgram(a);var A=new Float32Array([-1,-1,0,0,1,-1,1,0,-1,1,0,1,-1,1,0,1,1,-1,1,0,1,1,1,1]),h=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,h);e.bufferData(e.ARRAY_BUFFER,A,e.STATIC_DRAW);var f=e.getAttribLocation(a,"position"),v=e.getAttribLocation(a,"uv");e.enableVertexAttribArray(f);e.enableVertexAttribArray(v);e.vertexAttribPointer(f,2,e.FLOAT,!1,16,0);e.vertexAttribPointer(v,2,e.FLOAT,!1,16,8);var u=e.createTexture();e.activeTexture(e.TEXTURE0);e.bindTexture(e.TEXTURE_2D,u);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);e.uniform1i(e.getUniformLocation(a,"image"),0);var c=new Image;function R(t){r.width=t.naturalWidth,r.height=t.naturalHeight,e.bindTexture(e.TEXTURE_2D,u),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.viewport(0,0,r.width,r.height)}c.onload=()=>R(c);c.src=E;var _=["time","intensity","scale","speed","octaves","persistence","lacunarity"],s={};_.forEach(t=>{s[t]=e.getUniformLocation(a,t)});var b={intensity:.2,scale:1.9,speed:2.26,octaves:3,persistence:.4,lacunarity:1.8},m={...b},x=!0,d=0,o=0;function p(t){if(requestAnimationFrame(p),!x){o=t;return}let n=o?Math.min((t-o)/1e3,.05):0;o=t,d+=n,e.useProgram(a),e.uniform1f(s.time,d),Object.keys(m).forEach(i=>{e.uniform1f(s[i],m[i])}),e.drawArrays(e.TRIANGLES,0,6)}requestAnimationFrame(p);})();
