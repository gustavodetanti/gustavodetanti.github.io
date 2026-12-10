
const imageOriginal='image_f68471f9.jpg';
// ==========================================
// WEBGL
// ==========================================

const canvas = document.querySelector("#canvas");

const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: true
});

if (!gl) {
    throw new Error("WebGL no disponible");
}

// ==========================================
// VERTEX SHADER
// ==========================================

const vertexShader = `

attribute vec2 position;
attribute vec2 uv;

varying vec2 vUv;

void main() {

    vUv = uv;

    gl_Position = vec4(position, 0.0, 1.0);
}

`;

// ==========================================
// FRAGMENT SHADER
// ==========================================

const fragmentShader = `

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

    // Segunda capa de deformación
    float detailX = fbm(
        p * 1.8 + vec2(12.4, 3.7),
        t * 1.3
    );

    float detailY = fbm(
        p * 1.8 + vec2(7.1, 15.2),
        t * 0.7
    );

    // Composición de campos
    vec2 displacement;

    displacement.x = nx * 0.75 + detailX * 0.25;

    displacement.y = ny * 0.75 + detailY * 0.25;

    // Desplazamiento final
    uv += displacement * intensity;

    // Límites de textura
    uv = clamp(uv, 0.001, 0.999);

    gl_FragColor = texture2D(image, uv);
}

`;

// ==========================================
// COMPILAR SHADERS
// ==========================================

function createShader(type, source) {

    const shader = gl.createShader(type);

    gl.shaderSource(shader, source);

    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {

        throw new Error(
            gl.getShaderInfoLog(shader)
        );
    }

    return shader;
}

const program = gl.createProgram();

gl.attachShader(
    program,
    createShader(gl.VERTEX_SHADER, vertexShader)
);

gl.attachShader(
    program,
    createShader(gl.FRAGMENT_SHADER, fragmentShader)
);

gl.linkProgram(program);

if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
}

gl.useProgram(program);


// ==========================================
// GEOMETRÍA
// ==========================================

const vertices = new Float32Array([

    -1, -1,  0, 0,
     1, -1,  1, 0,
    -1,  1,  0, 1,

    -1,  1,  0, 1,
     1, -1,  1, 0,
     1,  1,  1, 1

]);

const buffer = gl.createBuffer();

gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

gl.bufferData(
    gl.ARRAY_BUFFER,
    vertices,
    gl.STATIC_DRAW
);

const position = gl.getAttribLocation(
    program, "position"
);

const uv = gl.getAttribLocation(
    program, "uv"
);

gl.enableVertexAttribArray(position);
gl.enableVertexAttribArray(uv);

gl.vertexAttribPointer(
    position, 2, gl.FLOAT, false, 16, 0
);

gl.vertexAttribPointer(
    uv, 2, gl.FLOAT, false, 16, 8
);


// ==========================================
// TEXTURA
// ==========================================

const texture = gl.createTexture();

gl.activeTexture(gl.TEXTURE0);

gl.bindTexture(gl.TEXTURE_2D, texture);

gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_S,
    gl.CLAMP_TO_EDGE
);

gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_T,
    gl.CLAMP_TO_EDGE
);

gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR
);

gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MAG_FILTER,
    gl.LINEAR
);

gl.uniform1i(
    gl.getUniformLocation(program, "image"),
    0
);


// ==========================================
// CARGAR IMAGEN
// ==========================================

const img = new Image();

function loadImage(image) {

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    gl.bindTexture(gl.TEXTURE_2D, texture);

    gl.pixelStorei(
        gl.UNPACK_FLIP_Y_WEBGL,
        true
    );

    gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image
    );

    gl.viewport(
        0, 0,
        canvas.width,
        canvas.height
    );
}

img.onload = () => loadImage(img);

img.src=imageOriginal;


// Imagen inicial opcional
// img.src = "imagen.jpg";

 
// ==========================================
// UNIFORMS
// ==========================================

const names = [
    "time",
    "intensity",
    "scale",
    "speed",
    "octaves",
    "persistence",
    "lacunarity"
];

const uniforms = {};

names.forEach(name => {

    uniforms[name] = gl.getUniformLocation(
        program, name
    );
});


// ==========================================
// CONTROLES
// ==========================================

const defaults = {

    intensity: 0.2,
    scale: 1.9,
    speed: 2.26,
    octaves: 3,
    persistence: 0.4,
    lacunarity: 1.8

};

const controls = { ...defaults };

 


// ==========================================
// ANIMACIÓN
// ==========================================

let playing = true;

let elapsed = 0;
let lastTime = 0;

function render(timestamp) {

    requestAnimationFrame(render);

    if (!playing) {
        lastTime = timestamp;
        return;
    }

    const delta = lastTime
        ? Math.min((timestamp - lastTime) / 1000, 0.05)
        : 0;

    lastTime = timestamp;

    elapsed += delta;

    gl.useProgram(program);

    gl.uniform1f(uniforms.time, elapsed);

    Object.keys(controls).forEach(name => {

        gl.uniform1f(
            uniforms[name],
            controls[name]
        );
    });

    gl.drawArrays(
        gl.TRIANGLES,
        0,
        6
    );
}

requestAnimationFrame(render);

 
 
