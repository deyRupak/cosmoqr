import { useEffect, useRef } from "react";
import QRCode from "qrcode";

type Particle = {
    qrX: number;
    qrY: number;

    galaxyX: number;
    galaxyY: number;

    color: string;
    size: number;

    delay: number;

    angle: number;
    radius: number;
    armOffset: number;

    twinkle: number;
    depth: number;
    brightness: number;
    cluster: number;
    drift: number;
};

type CosmoCanvasProps = {
    content: string;
    isGalaxy: boolean;
    isEmpty: boolean;
};

function pseudoRandom(value: number) {
    const result =
        Math.sin(value * 12.9898) * 43758.5453;

    return result - Math.floor(result);
}

function getModuleColor(
    normalizedX: number,
    normalizedY: number,
    row: number,
    column: number
) {
    const variation = pseudoRandom(
        row * 97 + column * 31
    );

    const colorFields = [
        {
            x: 0.2,
            y: 0.25,
            colors: ["#3b82f6", "#6366f1", "#8b5cf6"],
        },
        {
            x: 0.7,
            y: 0.2,
            colors: ["#a855f7", "#ec4899", "#ef4444"],
        },
        {
            x: 0.62,
            y: 0.62,
            colors: ["#7c3aed", "#c084fc", "#94a3b8"],
        },
        {
            x: 0.3,
            y: 0.72,
            colors: ["#2563eb", "#8b5cf6", "#f97316"],
        },
        {
            x: 0.82,
            y: 0.7,
            colors: ["#f97316", "#ef4444", "#a855f7"],
        },
    ];

    let closestField = colorFields[0];
    let closestDistance = Infinity;

    colorFields.forEach((field) => {
        const distance = Math.hypot(
            normalizedX - field.x,
            normalizedY - field.y
        );

        if (distance < closestDistance) {
            closestDistance = distance;
            closestField = field;
        }
    });

    if (variation > 0.95) {
        return "#d1d5db";
    }

    const colorIndex = Math.min(
        closestField.colors.length - 1,
        Math.floor(
            variation * closestField.colors.length
        )
    );

    return closestField.colors[colorIndex];
}

function easeInOutCubic(value: number) {
    return value < 0.5
        ? 4 * value * value * value
        : 1 -
        Math.pow(-2 * value + 2, 3) /
        2;
}

function easeOutCubic(value: number) {
    return 1 - Math.pow(1 - value, 3);
}

function clamp(
    value: number,
    min = 0,
    max = 1
) {
    return Math.min(
        max,
        Math.max(min, value)
    );
}

function lerp(
    a: number,
    b: number,
    amount: number
) {
    return a + (b - a) * amount;
}

function hexToRgba(
    hex: string,
    alpha: number
) {
    const normalized =
        hex.replace("#", "");

    const r = parseInt(
        normalized.slice(0, 2),
        16
    );

    const g = parseInt(
        normalized.slice(2, 4),
        16
    );

    const b = parseInt(
        normalized.slice(4, 6),
        16
    );

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function CosmoCanvas({
    content,
    isGalaxy,
    isEmpty,
}: CosmoCanvasProps) {
    const canvasRef =
        useRef<HTMLCanvasElement>(null);

    const particlesRef =
        useRef<Particle[]>([]);

    const animationFrameRef =
        useRef<number | null>(null);

    const progressRef =
        useRef(0);

    const targetRef =
        useRef(0);

    const lastTimeRef =
        useRef(0);

    const entryProgressRef =
        useRef(1);

    const wasEmptyRef =
        useRef(isEmpty);

    useEffect(() => {
        const canvas =
            canvasRef.current;

        if (!canvas) return;

        const context =
            canvas.getContext("2d");

        if (!context) return;

        let size = 0;

        const enteringFromEmpty =
            wasEmptyRef.current &&
            !isEmpty;

        if (enteringFromEmpty) {
            entryProgressRef.current = 0;
        }

        wasEmptyRef.current = isEmpty;

        const setupParticles = () => {

            /*
             * Empty input has no QR geometry.
             * The canvas will instead render the
             * singular hero star.
             */
            if (isEmpty) {
                particlesRef.current = [];
                return;
            }

            const qr = QRCode.create(
                content,
                {
                    errorCorrectionLevel: "H",
                }
            );

            const modules =
                qr.modules;

            const moduleCount =
                modules.size;

            const padding =
                size * 0.08;

            const cellSize =
                (size - padding * 2) /
                moduleCount;

            const particles: Particle[] =
                [];

            modules.data.forEach(
                (isDark, index) => {
                    if (!isDark) return;

                    const row =
                        Math.floor(
                            index / moduleCount
                        );

                    const column =
                        index % moduleCount;

                    const normalizedX =
                        column /
                        (moduleCount - 1);

                    const normalizedY =
                        row /
                        (moduleCount - 1);

                    const particleIndex =
                        particles.length;

                    particles.push({
                        qrX:
                            padding +
                            column *
                            cellSize +
                            cellSize / 2,

                        qrY:
                            padding +
                            row *
                            cellSize +
                            cellSize / 2,

                        galaxyX: 0,
                        galaxyY: 0,

                        color:
                            getModuleColor(
                                normalizedX,
                                normalizedY,
                                row,
                                column
                            ),

                        size: cellSize,

                        delay:
                            pseudoRandom(
                                particleIndex * 11
                            ),

                        angle: 0,
                        radius: 0,
                        armOffset: 0,

                        twinkle:
                            pseudoRandom(
                                particleIndex * 37
                            ),

                        depth:
                            pseudoRandom(
                                particleIndex * 53 + 17
                            ),

                        brightness:
                            0.65 +
                            pseudoRandom(
                                particleIndex * 61 + 5
                            ) *
                            0.55,

                        cluster:
                            pseudoRandom(
                                particleIndex * 73 + 19
                            ),

                        drift:
                            pseudoRandom(
                                particleIndex * 89 + 31
                            ),
                    });
                }
            );

            const armCount = 3;

            const maxRadius =
                size * 0.43;

            const centerX =
                size / 2;

            const centerY =
                size / 2;

            particles.forEach(
                (particle, index) => {
                    const random1 =
                        pseudoRandom(
                            index * 17 + 3
                        );

                    const random2 =
                        pseudoRandom(
                            index * 43 + 11
                        );

                    const random3 =
                        pseudoRandom(
                            index * 71 + 7
                        );

                    let radius =
                        Math.pow(
                            random1,
                            1.78
                        ) * maxRadius;

                    if (random3 < 0.18) {
                        radius *=
                            0.45 +
                            random2 * 0.4;
                    }

                    const arm =
                        index % armCount;

                    const armAngle =
                        arm *
                        ((Math.PI * 2) /
                            armCount);

                    const normalizedRadius =
                        radius /
                        maxRadius;

                    const spiralCurve =
                        normalizedRadius *
                        Math.PI *
                        (2.15 +
                            normalizedRadius *
                            0.9);

                    const armNoise =
                        Math.sin(
                            index * 0.47
                        ) *
                        0.08 *
                        normalizedRadius;

                    const spiralAngle =
                        armAngle +
                        spiralCurve +
                        armNoise;

                    const armScatter =
                        (random2 - 0.5) *
                        size *
                        (0.009 +
                            normalizedRadius *
                            0.065);

                    const escaped =
                        random3 > 0.91;

                    let angle: number;

                    if (escaped) {
                        angle =
                            random2 *
                            Math.PI *
                            2;
                    } else {
                        angle =
                            spiralAngle +
                            (random2 - 0.5) *
                            (0.28 +
                                normalizedRadius *
                                0.45);
                    }

                    const clusterBoost =
                        particle.cluster >
                        0.84;

                    if (clusterBoost) {
                        radius *=
                            0.82 +
                            pseudoRandom(
                                index * 101
                            ) *
                            0.12;
                    }

                    radius +=
                        Math.sin(
                            angle * 5 +
                            index * 0.12
                        ) *
                        size *
                        0.006;

                    const finalRadius =
                        Math.max(
                            size * 0.008,
                            radius +
                            armScatter
                        );

                    particle.angle =
                        angle;

                    particle.radius =
                        finalRadius;

                    particle.armOffset =
                        escaped
                            ? 0
                            : armScatter;

                    particle.galaxyX =
                        centerX +
                        Math.cos(angle) *
                        finalRadius;

                    particle.galaxyY =
                        centerY +
                        Math.sin(angle) *
                        finalRadius *
                        0.67;
                }
            );

            particlesRef.current =
                particles;
        };

        const resizeCanvas = () => {
            size = Math.min(
                window.innerWidth * 0.86,
                720
            );

            const dpr =
                window.devicePixelRatio ||
                1;

            canvas.width =
                size * dpr;

            canvas.height =
                size * dpr;

            canvas.style.width =
                `${size}px`;

            canvas.style.height =
                `${size}px`;

            context.setTransform(
                dpr,
                0,
                0,
                dpr,
                0,
                0
            );

            setupParticles();
        };

        const drawAmbientSpace = (
            presence: number
        ) => {
            if (presence <= 0)
                return;

            const centerX =
                size / 2;

            const centerY =
                size / 2;

            const gradient =
                context.createRadialGradient(
                    centerX,
                    centerY,
                    size * 0.02,
                    centerX,
                    centerY,
                    size * 0.52
                );

            gradient.addColorStop(
                0,
                `rgba(99,102,241,${0.065 * presence
                })`
            );

            gradient.addColorStop(
                0.32,
                `rgba(124,58,237,${0.035 * presence
                })`
            );

            gradient.addColorStop(
                0.65,
                `rgba(37,99,235,${0.018 * presence
                })`
            );

            gradient.addColorStop(
                1,
                "rgba(0,0,0,0)"
            );

            context.fillStyle =
                gradient;

            context.fillRect(
                0,
                0,
                size,
                size
            );
        };

        const drawDustLanes = (
            presence: number,
            time: number
        ) => {
            if (presence <= 0)
                return;

            const centerX =
                size / 2;

            const centerY =
                size / 2;

            context.save();

            context.globalCompositeOperation =
                "screen";

            for (
                let i = 0;
                i < 11;
                i++
            ) {
                const angle =
                    (i / 11) *
                    Math.PI *
                    2 +
                    0.3;

                const wobble =
                    Math.sin(
                        time * 0.08 +
                        i * 1.7
                    ) *
                    0.025;

                const laneAngle =
                    angle + wobble;

                const startRadius =
                    size * 0.09;

                const endRadius =
                    size *
                    (0.31 +
                        pseudoRandom(
                            i * 29
                        ) *
                        0.1);

                const x1 =
                    centerX +
                    Math.cos(
                        laneAngle
                    ) *
                    startRadius;

                const y1 =
                    centerY +
                    Math.sin(
                        laneAngle
                    ) *
                    startRadius *
                    0.67;

                const x2 =
                    centerX +
                    Math.cos(
                        laneAngle
                    ) *
                    endRadius;

                const y2 =
                    centerY +
                    Math.sin(
                        laneAngle
                    ) *
                    endRadius *
                    0.67;

                const gradient =
                    context.createLinearGradient(
                        x1,
                        y1,
                        x2,
                        y2
                    );

                gradient.addColorStop(
                    0,
                    `rgba(5,6,12,0)`
                );

                gradient.addColorStop(
                    0.3,
                    `rgba(5,6,12,${0.035 * presence
                    })`
                );

                gradient.addColorStop(
                    0.72,
                    `rgba(5,6,12,${0.07 * presence
                    })`
                );

                gradient.addColorStop(
                    1,
                    "rgba(5,6,12,0)"
                );

                context.strokeStyle =
                    gradient;

                context.lineWidth =
                    size *
                    (0.012 +
                        pseudoRandom(
                            i * 47
                        ) *
                        0.02);

                context.beginPath();

                context.moveTo(
                    x1,
                    y1
                );

                context.quadraticCurveTo(
                    centerX +
                    Math.cos(
                        laneAngle + 0.18
                    ) *
                    endRadius *
                    0.56,
                    centerY +
                    Math.sin(
                        laneAngle + 0.18
                    ) *
                    endRadius *
                    0.37,
                    x2,
                    y2
                );

                context.stroke();
            }

            context.restore();
        };

        const drawBackgroundStars = (
            presence: number,
            time: number
        ) => {
            if (presence <= 0)
                return;

            const starCount = 190;

            context.save();

            for (
                let i = 0;
                i < starCount;
                i++
            ) {
                const random1 =
                    pseudoRandom(
                        i * 113 + 7
                    );

                const random2 =
                    pseudoRandom(
                        i * 137 + 19
                    );

                const random3 =
                    pseudoRandom(
                        i * 157 + 31
                    );

                const x =
                    random1 * size;

                const y =
                    random2 * size;

                const twinkle =
                    0.55 +
                    Math.sin(
                        time * 0.8 +
                        i * 2.1
                    ) *
                    0.25;

                const radius =
                    0.35 +
                    random3 * 0.9;

                context.globalAlpha =
                    presence *
                    0.28 *
                    twinkle;

                context.fillStyle =
                    random3 > 0.82
                        ? "#c4b5fd"
                        : "#cbd5e1";

                context.beginPath();

                context.arc(
                    x,
                    y,
                    radius,
                    0,
                    Math.PI * 2
                );

                context.fill();
            }

            context.restore();

            context.globalAlpha = 1;
        };

        const drawStarClusters = (
            presence: number,
            time: number
        ) => {
            if (presence <= 0)
                return;

            const centerX =
                size / 2;

            const centerY =
                size / 2;

            const clusters = [
                {
                    angle: 0.7,
                    radius: 0.22,
                    count: 16,
                },
                {
                    angle: 2.75,
                    radius: 0.28,
                    count: 14,
                },
                {
                    angle: 4.8,
                    radius: 0.32,
                    count: 18,
                },
                {
                    angle: 1.55,
                    radius: 0.36,
                    count: 11,
                },
                {
                    angle: 3.75,
                    radius: 0.39,
                    count: 10,
                },
            ];

            clusters.forEach(
                (cluster, clusterIndex) => {
                    const clusterRadius =
                        size *
                        cluster.radius;

                    const baseX =
                        centerX +
                        Math.cos(
                            cluster.angle
                        ) *
                        clusterRadius;

                    const baseY =
                        centerY +
                        Math.sin(
                            cluster.angle
                        ) *
                        clusterRadius *
                        0.67;

                    for (
                        let i = 0;
                        i < cluster.count;
                        i++
                    ) {
                        const r1 =
                            pseudoRandom(
                                clusterIndex *
                                211 +
                                i * 17
                            );

                        const r2 =
                            pseudoRandom(
                                clusterIndex *
                                313 +
                                i * 23
                            );

                        const distance =
                            Math.pow(
                                r1,
                                1.7
                            ) *
                            size *
                            0.045;

                        const angle =
                            r2 *
                            Math.PI *
                            2;

                        const x =
                            baseX +
                            Math.cos(angle) *
                            distance;

                        const y =
                            baseY +
                            Math.sin(angle) *
                            distance *
                            0.65;

                        const pulse =
                            0.8 +
                            Math.sin(
                                time * 1.2 +
                                i
                            ) *
                            0.15;

                        const radius =
                            (0.45 +
                                r2 * 0.9) *
                            pulse;

                        context.globalAlpha =
                            presence * 0.65;

                        context.fillStyle =
                            i % 7 === 0
                                ? "#fff3d1"
                                : i % 3 === 0
                                    ? "#c4b5fd"
                                    : "#93c5fd";

                        context.beginPath();

                        context.arc(
                            x,
                            y,
                            radius,
                            0,
                            Math.PI * 2
                        );

                        context.fill();
                    }
                }
            );

            context.globalAlpha = 1;
        };

        const drawCore = (
            centerX: number,
            centerY: number,
            presence: number,
            time: number
        ) => {
            if (presence <= 0)
                return;

            const pulse =
                1 +
                Math.sin(
                    time * 2.2
                ) *
                0.045;

            const outerRadius =
                size *
                0.18 *
                pulse;

            const outerGradient =
                context.createRadialGradient(
                    centerX,
                    centerY,
                    0,
                    centerX,
                    centerY,
                    outerRadius
                );

            outerGradient.addColorStop(
                0,
                `rgba(255,244,220,${presence * 0.42
                })`
            );

            outerGradient.addColorStop(
                0.18,
                `rgba(255,190,100,${presence * 0.24
                })`
            );

            outerGradient.addColorStop(
                0.48,
                `rgba(249,115,22,${presence * 0.08
                })`
            );

            outerGradient.addColorStop(
                1,
                "rgba(249,115,22,0)"
            );

            context.fillStyle =
                outerGradient;

            context.beginPath();

            context.arc(
                centerX,
                centerY,
                outerRadius,
                0,
                Math.PI * 2
            );

            context.fill();

            const coreRadius =
                size *
                0.055 *
                pulse;

            const coreGradient =
                context.createRadialGradient(
                    centerX,
                    centerY,
                    0,
                    centerX,
                    centerY,
                    coreRadius
                );

            coreGradient.addColorStop(
                0,
                `rgba(255,255,245,${presence * 0.98
                })`
            );

            coreGradient.addColorStop(
                0.2,
                `rgba(255,226,170,${presence * 0.9
                })`
            );

            coreGradient.addColorStop(
                0.55,
                `rgba(255,150,60,${presence * 0.38
                })`
            );

            coreGradient.addColorStop(
                1,
                "rgba(255,120,40,0)"
            );

            context.fillStyle =
                coreGradient;

            context.beginPath();

            context.arc(
                centerX,
                centerY,
                coreRadius,
                0,
                Math.PI * 2
            );

            context.fill();

            context.globalAlpha =
                presence * 0.95;

            context.fillStyle =
                "#fff8e7";

            context.beginPath();

            context.arc(
                centerX,
                centerY,
                size * 0.007,
                0,
                Math.PI * 2
            );

            context.fill();

            context.globalAlpha = 1;
        };

        const drawEmptyStar = (
            time: number
        ) => {
            const centerX =
                size / 2;

            const centerY =
                size / 2;

            const pulse =
                1 +
                Math.sin(time * 1.8) *
                0.055;

            const outerRadius =
                size *
                0.075 *
                pulse;

            const glow =
                context.createRadialGradient(
                    centerX,
                    centerY,
                    0,
                    centerX,
                    centerY,
                    outerRadius
                );

            glow.addColorStop(
                0,
                "rgba(255,248,230,0.95)"
            );

            glow.addColorStop(
                0.18,
                "rgba(255,215,145,0.7)"
            );

            glow.addColorStop(
                0.45,
                "rgba(168,85,247,0.22)"
            );

            glow.addColorStop(
                1,
                "rgba(168,85,247,0)"
            );

            context.fillStyle =
                glow;

            context.beginPath();

            context.arc(
                centerX,
                centerY,
                outerRadius,
                0,
                Math.PI * 2
            );

            context.fill();

            /*
             * Main four-point star.
             */
            const flare =
                size *
                0.055 *
                pulse;

            context.save();

            context.globalCompositeOperation =
                "screen";

            context.fillStyle =
                "#fff8e7";

            context.globalAlpha =
                0.95;

            context.beginPath();

            context.moveTo(
                centerX,
                centerY - flare
            );

            context.lineTo(
                centerX + flare * 0.16,
                centerY - flare * 0.16
            );

            context.lineTo(
                centerX + flare,
                centerY
            );

            context.lineTo(
                centerX + flare * 0.16,
                centerY + flare * 0.16
            );

            context.lineTo(
                centerX,
                centerY + flare
            );

            context.lineTo(
                centerX - flare * 0.16,
                centerY + flare * 0.16
            );

            context.lineTo(
                centerX - flare,
                centerY
            );

            context.lineTo(
                centerX - flare * 0.16,
                centerY - flare * 0.16
            );

            context.closePath();

            context.fill();

            /*
             * Bright nucleus.
             */
            context.globalAlpha = 1;

            context.beginPath();

            context.arc(
                centerX,
                centerY,
                size * 0.008,
                0,
                Math.PI * 2
            );

            context.fill();

            context.restore();
        };

        const drawEmptyToGalaxy = (
            timestamp: number,
            progress: number
        ) => {
            const centerX =
                size / 2;

            const centerY =
                size / 2;

            const time =
                timestamp * 0.001;

            /*
             * Phase 1:
             * The star charges before exploding.
             */
            const chargeProgress =
                clamp(progress / 0.22);

            if (chargeProgress < 1) {
                const pulse =
                    1 +
                    Math.sin(
                        time * 8
                    ) *
                    0.12 *
                    chargeProgress;

                const radius =
                    size *
                    0.075 *
                    pulse;

                const glow =
                    context.createRadialGradient(
                        centerX,
                        centerY,
                        0,
                        centerX,
                        centerY,
                        radius * 2.8
                    );

                glow.addColorStop(
                    0,
                    `rgba(255,255,245,${0.95 *
                    chargeProgress})`
                );

                glow.addColorStop(
                    0.18,
                    `rgba(255,215,145,${0.7 *
                    chargeProgress})`
                );

                glow.addColorStop(
                    0.5,
                    `rgba(168,85,247,${0.25 *
                    chargeProgress})`
                );

                glow.addColorStop(
                    1,
                    "rgba(168,85,247,0)"
                );

                context.fillStyle =
                    glow;

                context.beginPath();

                context.arc(
                    centerX,
                    centerY,
                    radius * 2.8,
                    0,
                    Math.PI * 2
                );

                context.fill();

                drawEmptyStar(time);

                return;
            }

            /*
             * Phase 2:
             * Star explodes and particles travel
             * outward before settling into the galaxy.
             */
            const explosionProgress =
                clamp(
                    (progress - 0.22) /
                    0.78
                );

            const explosionEase =
                easeOutCubic(
                    explosionProgress
                );

            /*
             * Atmospheric flash.
             */
            if (
                explosionProgress < 0.45
            ) {
                const flash =
                    Math.sin(
                        (explosionProgress /
                            0.45) *
                        Math.PI
                    );

                const flashGradient =
                    context.createRadialGradient(
                        centerX,
                        centerY,
                        0,
                        centerX,
                        centerY,
                        size * 0.48
                    );

                flashGradient.addColorStop(
                    0,
                    `rgba(255,255,255,${flash *
                    0.18})`
                );

                flashGradient.addColorStop(
                    0.18,
                    `rgba(255,190,100,${flash *
                    0.1})`
                );

                flashGradient.addColorStop(
                    0.5,
                    `rgba(168,85,247,${flash *
                    0.055})`
                );

                flashGradient.addColorStop(
                    1,
                    "rgba(168,85,247,0)"
                );

                context.fillStyle =
                    flashGradient;

                context.fillRect(
                    0,
                    0,
                    size,
                    size
                );
            }

            /*
             * Bring the normal galaxy environment in
             * gradually during the explosion.
             */
            const environmentPresence =
                easeOutCubic(
                    clamp(
                        explosionProgress /
                        0.72
                    )
                );

            drawAmbientSpace(
                environmentPresence
            );

            drawBackgroundStars(
                environmentPresence,
                time
            );

            drawDustLanes(
                environmentPresence,
                time
            );

            drawStarClusters(
                environmentPresence,
                time
            );

            particlesRef.current.forEach(
                (particle, index) => {
                    /*
                     * Direction from the center toward this
                     * particle's eventual galaxy position.
                     */
                    const dx =
                        particle.galaxyX -
                        centerX;

                    const dy =
                        particle.galaxyY -
                        centerY;

                    const distance =
                        Math.hypot(dx, dy) || 1;

                    const directionX =
                        dx / distance;

                    const directionY =
                        dy / distance;

                    /*
                     * Every particle gets a slightly different
                     * timing so the explosion feels organic.
                     */
                    const delay =
                        particle.delay * 0.12;

                    const particleProgress =
                        clamp(
                            (explosionProgress -
                                delay) /
                            (1 - delay)
                        );

                    /*
                     * First shoot beyond the galaxy,
                     * then fall back into the final orbit.
                     */
                    const outwardDistance =
                        Math.min(
                            size * 0.52,
                            Math.max(
                                size * 0.025,
                                particle.radius *
                                1.45
                            )
                        );

                    const outwardProgress =
                        easeOutCubic(
                            clamp(
                                particleProgress /
                                0.58
                            )
                        );

                    const settleProgress =
                        easeInOutCubic(
                            clamp(
                                (particleProgress -
                                    0.42) /
                                0.58
                            )
                        );

                    const launchX =
                        centerX +
                        directionX *
                        outwardDistance;

                    const launchY =
                        centerY +
                        directionY *
                        outwardDistance;

                    const rotationProgress =
                        easeInOutCubic(
                            clamp(
                                (particleProgress - 0.45) /
                                0.55
                            )
                        );

                    const baseAngularSpeed =
                        0.22 /
                        (
                            1 +
                            particle.radius /
                            (size * 0.12)
                        );

                    const individualSpeed =
                        baseAngularSpeed *
                        (
                            0.92 +
                            particle.drift *
                            0.16
                        );

                    const rotation =
                        time *
                        individualSpeed *
                        rotationProgress;

                    const rotatedAngle =
                        particle.angle +
                        rotation;

                    const depthScale =
                        0.92 +
                        particle.depth * 0.1;

                    const finalX =
                        centerX +
                        Math.cos(rotatedAngle) *
                        particle.radius *
                        depthScale;

                    const finalY =
                        centerY +
                        Math.sin(rotatedAngle) *
                        particle.radius *
                        0.67 *
                        depthScale;

                    let x: number;
                    let y: number;

                    if (
                        particleProgress < 0.42
                    ) {
                        x = lerp(
                            centerX,
                            launchX,
                            outwardProgress
                        );

                        y = lerp(
                            centerY,
                            launchY,
                            outwardProgress
                        );
                    } else {
                        x = lerp(
                            launchX,
                            finalX,
                            settleProgress
                        );

                        y = lerp(
                            launchY,
                            finalY,
                            settleProgress
                        );
                    }

                    /*
                     * Small irregularity makes the explosion
                     * feel less mechanically radial.
                     */
                    const wobble =
                        Math.sin(
                            time * 2 +
                            index * 0.7
                        ) *
                        size *
                        0.003 *
                        particleProgress;

                    x +=
                        -directionY *
                        wobble;

                    y +=
                        directionX *
                        wobble;

                    const brightness =
                        particle.brightness;

                    const isBrightStar =
                        brightness > 1.02;

                    const isHeroStar =
                        brightness > 1.13 &&
                        particle.depth > 0.72;

                    const isHotStar =
                        particle.depth > 0.82 &&
                        particle.twinkle > 0.72;

                    const isWarmStar =
                        particle.cluster > 0.91 &&
                        brightness > 0.92;

                    let starColor =
                        particle.color;

                    if (isHotStar) {
                        starColor =
                            brightness > 1.05
                                ? "#e0e7ff"
                                : "#bfdbfe";
                    } else if (isWarmStar) {
                        starColor =
                            brightness > 1.05
                                ? "#fff7d6"
                                : "#fde68a";
                    }

                    const galaxySize =
                        Math.max(
                            0.7,
                            particle.size *
                            (0.11 +
                                particle.depth *
                                0.16)
                        );

                    const targetSize =
                        galaxySize *
                        (particle.cluster >
                            0.84
                            ? 1.35
                            : 1) *
                        (isHeroStar
                            ? 2.05
                            : isBrightStar
                                ? 1.55
                                : 1);

                    /*
                     * Particles start as hot pieces of the star
                     * and shrink into their normal galaxy size.
                     */
                    const sizeProgress =
                        easeOutCubic(
                            particleProgress
                        );

                    const particleSize =
                        lerp(
                            particle.size * 0.45,
                            targetSize,
                            sizeProgress
                        );

                    const twinkle =
                        0.8 +
                        Math.sin(
                            time *
                            (1.1 +
                                particle.twinkle *
                                1.2) +
                            index * 0.73
                        ) *
                        0.2;

                    const alpha =
                        clamp(
                            (0.7 +
                                brightness *
                                0.45) *
                            twinkle
                        );

                    /*
                     * Explosion streak.
                     */
                    if (
                        particleProgress < 0.5
                    ) {
                        const streak =
                            size *
                            0.035 *
                            (1 -
                                particleProgress /
                                0.5);

                        context.globalAlpha =
                            alpha * 0.5;

                        context.fillStyle =
                            starColor;

                        context.fillRect(
                            x -
                            directionX *
                            streak,
                            y -
                            directionY *
                            streak,
                            Math.max(
                                1,
                                streak * 1.8
                            ),
                            Math.max(
                                1,
                                particleSize *
                                0.4
                            )
                        );
                    }

                    context.globalAlpha =
                        alpha;

                    /*
                     * Bright particles get a little glow
                     * during the explosion.
                     */
                    if (
                        isBrightStar &&
                        particleProgress < 0.85
                    ) {
                        const glow =
                            context.createRadialGradient(
                                x,
                                y,
                                0,
                                x,
                                y,
                                particleSize * 5
                            );

                        glow.addColorStop(
                            0,
                            hexToRgba(
                                starColor,
                                0.5 *
                                (1 -
                                    particleProgress *
                                    0.3)
                            )
                        );

                        glow.addColorStop(
                            0.35,
                            hexToRgba(
                                starColor,
                                0.16 *
                                (1 -
                                    particleProgress *
                                    0.3)
                            )
                        );

                        glow.addColorStop(
                            1,
                            "rgba(0,0,0,0)"
                        );

                        context.fillStyle =
                            glow;

                        context.beginPath();

                        context.arc(
                            x,
                            y,
                            particleSize * 4,
                            0,
                            Math.PI * 2
                        );

                        context.fill();
                    }

                    /*
 * Gradually transform the explosion particles
 * into the normal galaxy stars.
 */
                    const galaxyStyleProgress =
                        easeInOutCubic(
                            clamp(
                                (particleProgress - 0.25) /
                                0.75
                            )
                        );

                    const finalSize =
                        particleSize *
                        lerp(
                            1.35,
                            1,
                            galaxyStyleProgress
                        );

                    /*
                     * Glow starts early and becomes stronger as the
                     * particles settle into the galaxy.
                     */
                    if (
                        galaxyStyleProgress > 0.05
                    ) {
                        const glowStrength =
                            galaxyStyleProgress *
                            (isHeroStar ? 0.55 : 0.32);

                        const glow =
                            context.createRadialGradient(
                                x,
                                y,
                                0,
                                x,
                                y,
                                finalSize * 4.5
                            );

                        glow.addColorStop(
                            0,
                            hexToRgba(
                                starColor,
                                glowStrength
                            )
                        );

                        glow.addColorStop(
                            0.3,
                            hexToRgba(
                                starColor,
                                glowStrength * 0.28
                            )
                        );

                        glow.addColorStop(
                            1,
                            "rgba(0,0,0,0)"
                        );

                        context.globalAlpha =
                            alpha *
                            galaxyStyleProgress;

                        context.fillStyle =
                            glow;

                        context.beginPath();

                        context.arc(
                            x,
                            y,
                            finalSize * 4.5,
                            0,
                            Math.PI * 2
                        );

                        context.fill();
                    }

                    /*
                     * Square star body.
                     */
                    context.globalAlpha =
                        alpha;

                    context.fillStyle =
                        starColor;

                    context.fillRect(
                        x - finalSize / 2,
                        y - finalSize / 2,
                        finalSize,
                        finalSize
                    );

                    /*
                     * Cross flare gradually appears as the particle
                     * becomes part of the galaxy.
                     */
                    if (
                        galaxyStyleProgress > 0.55 &&
                        (
                            isHeroStar ||
                            (
                                brightness > 1.1 &&
                                particle.depth > 0.65
                            )
                        )
                    ) {
                        const flareProgress =
                            clamp(
                                (galaxyStyleProgress - 0.55) /
                                0.45
                            );

                        const flare =
                            finalSize *
                            (
                                isHeroStar
                                    ? 3.8
                                    : 2.8
                            ) *
                            flareProgress;

                        context.globalAlpha =
                            alpha *
                            0.22 *
                            flareProgress;

                        context.fillRect(
                            x - flare / 2,
                            y - 0.35,
                            flare,
                            0.7
                        );

                        context.fillRect(
                            x - 0.35,
                            y - flare / 2,
                            0.7,
                            flare
                        );
                    }
                });

            context.globalAlpha = 1;
        };

        const draw = (
            timestamp: number
        ) => {
            context.clearRect(
                0,
                0,
                size,
                size
            );

            context.fillStyle =
                "#06070c";

            context.fillRect(
                0,
                0,
                size,
                size
            );

            /*
            * Empty input = singular star.
            */
            if (isEmpty) {
                drawEmptyStar(
                    timestamp * 0.001
                );

                context.globalAlpha = 1;

                return;
            }

            if (
                entryProgressRef.current < 1
            ) {
                drawEmptyToGalaxy(
                    timestamp,
                    entryProgressRef.current
                );

                context.globalAlpha = 1;

                return;
            }

            const rawProgress =
                progressRef.current;

            const morphProgress =
                easeInOutCubic(
                    rawProgress
                );

            const galaxyPresence =
                easeOutCubic(
                    clamp(
                        (rawProgress -
                            0.28) /
                        0.72
                    )
                );

            const releaseProgress =
                easeOutCubic(
                    clamp(
                        (rawProgress -
                            0.12) /
                        0.5
                    )
                );

            const corePresence =
                easeOutCubic(
                    clamp(
                        (rawProgress -
                            0.42) /
                        0.38
                    )
                );

            const centerX =
                size / 2;

            const centerY =
                size / 2;

            const time =
                timestamp * 0.001;

            drawAmbientSpace(
                galaxyPresence
            );

            drawBackgroundStars(
                galaxyPresence,
                time
            );

            drawDustLanes(
                galaxyPresence,
                time
            );

            drawStarClusters(
                galaxyPresence,
                time
            );

            particlesRef.current.forEach(
                (particle, index) => {
                    const localProgress =
                        clamp(
                            (releaseProgress -
                                particle.delay *
                                0.12) /
                            0.88
                        );

                    const localMorph =
                        easeInOutCubic(
                            localProgress
                        );

                    const baseAngularSpeed =
                        0.22 /
                        (1 +
                            particle.radius /
                            (size * 0.12));

                    const individualSpeed =
                        baseAngularSpeed *
                        (0.92 +
                            particle.drift *
                            0.16);

                    const rotation =
                        time *
                        individualSpeed *
                        easeInOutCubic(
                            clamp(
                                (rawProgress -
                                    0.55) /
                                0.45
                            )
                        );

                    const drift =
                        Math.sin(
                            time *
                            (0.25 +
                                particle.drift *
                                0.25) +
                            particle.angle
                        ) *
                        size *
                        0.002 *
                        galaxyPresence;

                    const currentAngle =
                        particle.angle +
                        rotation;

                    const depthScale =
                        0.92 +
                        particle.depth *
                        0.1;

                    const galaxyX =
                        centerX +
                        Math.cos(
                            currentAngle
                        ) *
                        particle.radius *
                        depthScale +
                        drift;

                    const galaxyY =
                        centerY +
                        Math.sin(
                            currentAngle
                        ) *
                        particle.radius *
                        0.67 *
                        depthScale +
                        drift * 0.5;

                    const overshoot =
                        Math.sin(
                            localProgress *
                            Math.PI
                        ) *
                        size *
                        0.025 *
                        (particle.radius /
                            (size * 0.43));

                    const directionX =
                        Math.cos(
                            particle.angle
                        );

                    const directionY =
                        Math.sin(
                            particle.angle
                        ) * 0.67;

                    const cinematicX =
                        galaxyX +
                        directionX *
                        overshoot;

                    const cinematicY =
                        galaxyY +
                        directionY *
                        overshoot;

                    const x = lerp(
                        particle.qrX,
                        cinematicX,
                        localMorph
                    );

                    const y = lerp(
                        particle.qrY,
                        cinematicY,
                        localMorph
                    );

                    const isBrightStar =
                        particle.brightness >
                        1.02;

                    const isHeroStar =
                        particle.brightness >
                        1.13 &&
                        particle.depth >
                        0.72;

                    const isHotStar =
                        particle.depth >
                        0.82 &&
                        particle.twinkle >
                        0.72;

                    const isWarmStar =
                        particle.cluster >
                        0.91 &&
                        particle.brightness >
                        0.92;

                    let starColor =
                        particle.color;

                    if (isHotStar) {
                        starColor =
                            particle.brightness >
                                1.05
                                ? "#e0e7ff"
                                : "#bfdbfe";
                    } else if (
                        isWarmStar
                    ) {
                        starColor =
                            particle.brightness >
                                1.05
                                ? "#fff7d6"
                                : "#fde68a";
                    }

                    const baseStarSize =
                        particle.size *
                        (0.11 +
                            particle.depth *
                            0.16);

                    const galaxySize =
                        Math.max(
                            0.7,
                            baseStarSize
                        );

                    const clusterMultiplier =
                        particle.cluster >
                            0.84
                            ? 1.35
                            : 1;

                    const brightMultiplier =
                        isHeroStar
                            ? 2.05
                            : isBrightStar
                                ? 1.55
                                : 1;

                    const targetSize =
                        galaxySize *
                        clusterMultiplier *
                        brightMultiplier;

                    const particleSize =
                        lerp(
                            particle.size,
                            targetSize,
                            localMorph
                        );

                    const twinkle =
                        0.78 +
                        Math.sin(
                            time *
                            (1.1 +
                                particle.twinkle *
                                1.2) +
                            index * 0.73
                        ) *
                        0.22;

                    let alpha =
                        particle.brightness *
                        twinkle;

                    alpha = lerp(
                        1,
                        alpha,
                        galaxyPresence
                    );

                    alpha *=
                        0.72 +
                        particle.depth *
                        0.32;

                    context.globalAlpha =
                        clamp(alpha);

                    context.fillStyle =
                        starColor;

                    const finalSize =
                        particleSize *
                        (rawProgress < 0.2
                            ? 1 +
                            Math.sin(
                                rawProgress *
                                Math.PI *
                                5
                            ) *
                            0.18
                            : 1);

                    if (
                        galaxyPresence >
                        0.5 &&
                        isBrightStar
                    ) {
                        const glow =
                            context.createRadialGradient(
                                x,
                                y,
                                0,
                                x,
                                y,
                                finalSize * 4
                            );

                        glow.addColorStop(
                            0,
                            hexToRgba(
                                starColor,
                                (isHeroStar
                                    ? 0.5
                                    : 0.3) *
                                galaxyPresence
                            )
                        );

                        glow.addColorStop(
                            1,
                            "rgba(0,0,0,0)"
                        );

                        context.fillStyle =
                            glow;

                        context.beginPath();

                        context.arc(
                            x,
                            y,
                            finalSize * 4,
                            0,
                            Math.PI * 2
                        );

                        context.fill();

                        context.fillStyle =
                            starColor;
                    }

                    context.fillRect(
                        x -
                        finalSize / 2,
                        y -
                        finalSize / 2,
                        finalSize,
                        finalSize
                    );

                    if (
                        galaxyPresence >
                        0.72 &&
                        (isHeroStar ||
                            (particle.brightness >
                                1.1 &&
                                particle.depth >
                                0.65))
                    ) {
                        const flare =
                            finalSize *
                            (isHeroStar
                                ? 3.8
                                : 2.8);

                        context.globalAlpha =
                            alpha * 0.22;

                        context.fillRect(
                            x -
                            flare / 2,
                            y - 0.35,
                            flare,
                            0.7
                        );

                        context.fillRect(
                            x - 0.35,
                            y -
                            flare / 2,
                            0.7,
                            flare
                        );
                    }

                    if (
                        rawProgress > 0.22 &&
                        rawProgress < 0.68 &&
                        particle.radius >
                        size * 0.12
                    ) {
                        const streakStrength =
                            Math.sin(
                                ((rawProgress -
                                    0.22) /
                                    0.46) *
                                Math.PI
                            );

                        const streakLength =
                            size *
                            0.012 *
                            streakStrength *
                            (particle.radius /
                                (size * 0.43));

                        context.globalAlpha =
                            alpha *
                            0.18 *
                            streakStrength;

                        context.fillRect(
                            x -
                            directionX *
                            (streakLength /
                                2),
                            y -
                            directionY *
                            (streakLength /
                                2),
                            Math.max(
                                1,
                                streakLength
                            ),
                            Math.max(
                                1,
                                finalSize * 0.35
                            )
                        );
                    }
                }
            );

            context.globalAlpha = 1;

            if (
                rawProgress > 0.14 &&
                rawProgress < 0.42
            ) {
                const flashProgress =
                    Math.sin(
                        ((rawProgress -
                            0.14) /
                            0.28) *
                        Math.PI
                    );

                const flashGradient =
                    context.createRadialGradient(
                        centerX,
                        centerY,
                        0,
                        centerX,
                        centerY,
                        size * 0.38
                    );

                flashGradient.addColorStop(
                    0,
                    `rgba(255,255,255,${flashProgress * 0.055
                    })`
                );

                flashGradient.addColorStop(
                    0.25,
                    `rgba(168,85,247,${flashProgress * 0.04
                    })`
                );

                flashGradient.addColorStop(
                    1,
                    "rgba(168,85,247,0)"
                );

                context.fillStyle =
                    flashGradient;

                context.fillRect(
                    0,
                    0,
                    size,
                    size
                );
            }

            drawCore(
                centerX,
                centerY,
                corePresence,
                time
            );

            context.globalAlpha = 1;
        };

        const animate = (
            timestamp: number
        ) => {
            const lastTime =
                lastTimeRef.current ||
                timestamp;

            const delta =
                timestamp - lastTime;

            lastTimeRef.current =
                timestamp;

            const difference =
                targetRef.current -
                progressRef.current;

            if (
                Math.abs(difference) >
                0.001
            ) {
                progressRef.current +=
                    difference *
                    Math.min(
                        delta / 340,
                        1
                    );
            } else {
                progressRef.current =
                    targetRef.current;
            }

            if (
                entryProgressRef.current < 1
            ) {
                entryProgressRef.current =
                    Math.min(
                        entryProgressRef.current +
                        delta / 1450,
                        1
                    );
            }

            draw(timestamp);

            animationFrameRef.current =
                requestAnimationFrame(
                    animate
                );
        };

        resizeCanvas();

        animationFrameRef.current =
            requestAnimationFrame(
                animate
            );

        window.addEventListener(
            "resize",
            resizeCanvas
        );

        return () => {
            window.removeEventListener(
                "resize",
                resizeCanvas
            );

            if (
                animationFrameRef.current
            ) {
                cancelAnimationFrame(
                    animationFrameRef.current
                );
            }
        };
    }, [content, isEmpty]);

    useEffect(() => {
        if (isEmpty) {
            return;
        }

        targetRef.current =
            isGalaxy ? 1 : 0;
    }, [isGalaxy, isEmpty]);

    return (
        <canvas
            ref={canvasRef}
            className="cosmo-canvas"
            aria-label={
                isGalaxy
                    ? "A living galaxy made from QR code modules"
                    : "A colorful cosmic QR code"
            }
        />
    );
}

export default CosmoCanvas;