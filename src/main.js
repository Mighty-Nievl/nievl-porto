import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

// Initialize Lenis for Smooth Scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    width: '100%',
})

// Sync Lenis and ScrollTrigger
lenis.on('scroll', ScrollTrigger.update)

// Add Lenis to GSAP Ticker for perfect sync
gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)

console.log('Nievl Portfolio Initialized')

// Example entrance animation (placeholder)
document.addEventListener('DOMContentLoaded', () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });
    
    // Make parent visible immediately before animating children
    gsap.set('.hero-title', { opacity: 1 });

    // Terminal Typing Effect
    // Only one cursor element that moves
    const cursor = document.createElement('span');
    cursor.textContent = '_';
    cursor.className = 'cursor-blink';
    cursor.style.display = 'inline-block';
    
    // Clear initial content
    const targets = document.querySelectorAll('.split-target');
    targets.forEach(target => {
        target.dataset.originalText = target.textContent;
        target.textContent = '';
        target.style.display = 'inline-block';
    });

    // Custom Typing Function
    function typeWriter(element, text, speed = 100) {
        return new Promise(resolve => {
            let i = 0;
            element.appendChild(cursor); // Move cursor to current element
            
            function type() {
                if (i < text.length) {
                    const char = document.createTextNode(text.charAt(i));
                    element.insertBefore(char, cursor);
                    // Ensure focus/visibility follows the typing cursor
                    // optional: cursor.scrollIntoView({width: "nearest"}); 
                    i++;
                    setTimeout(type, speed + (Math.random() * 50)); 
                } else {
                    resolve();
                }
            }
            type();
        });
    }
    
    // Animate Sequentially
    async function runTyping() {
        // Ensure viewport focuses on the target area immediately
        const firstTarget = document.querySelector('.split-target');
        if (firstTarget) {
            firstTarget.scrollIntoView({ behavior: 'auto', block: 'center' });
        }

        const hash = window.location.hash;
        
        // If Deep Link Exists (e.g. #projects or #contact)
        // Skip animation and snap directly to content
        if (hash && hash.length > 1) {
            // Restore text immediately
            const titleParts = document.querySelectorAll('.split-target');
            titleParts.forEach(part => {
                part.textContent = part.dataset.originalText;
                part.style.display = 'inline-block';
            });
            
            // Make final visual state immediately
            gsap.set('.hero-content', { y: 0 }); // Ensure centered/top position is final
            gsap.set('.hero-subtitle', { y: 0, opacity: 1 });
            gsap.set('.hero-desc', { y: 0, opacity: 1 });
            gsap.set('.hero-cta .btn', { x: 0, opacity: 1 });
            gsap.set('.header', { opacity: 1 });
            
            // Allow Lenis/Browser to handle the scroll naturally, 
            // or force a scroll update if needed.
            // But importantly, we skip the delays.
            return; 
        }

        // Calculate Center Offset
        // We want the text "Halo, Aku Nievl" to be visually centered.
        // Currently, it's pushed up by the layout flow even if siblings are opacity 0.
        // We calculate the distance needed to push the whole content down to center the text.
        
        const heroContent = document.querySelector('.hero-content');
        const heroTitle = document.querySelector('.hero-title');
        
        // Approximate visible center of the title text relative to content top
        // Title is at top, so its center is titleHeight / 2.
        // The container is centered in viewport.
        // Container height includes hidden elements.
        // Container center is at viewport center.
        // Container top is at (ViewportHeight - ContainerHeight) / 2.
        // Title center is at Container Top + TitleHeight/2.
        // We want Title Center to be at Viewport Center.
        // Difference = ViewportCenter - TitleCenter.
        // We need to translate Container DOWN by this difference.
        // Difference = ViewportCenter - (ContainerTop + TitleHeight/2)
        // Substitute ContainerTop:
        // Diff = ViewportCenter - (ViewportCenter - ContainerHeight/2 + TitleHeight/2)
        // Diff = ViewportCenter - ViewportCenter + ContainerHeight/2 - TitleHeight/2
        // Diff = (ContainerHeight - TitleHeight) / 2
        
        const offset = (heroContent.offsetHeight - heroTitle.offsetHeight) / 2;
        
        // Apply initial offset
        gsap.set('.hero-content', { y: offset });
        
        // Initial delay before typing starts
        await new Promise(r => setTimeout(r, 500)); 
        
        const titleParts = document.querySelectorAll('.split-target');
        for (const part of titleParts) {
            await typeWriter(part, part.dataset.originalText, 80);
            // Small pause between words if distinct elements
            await new Promise(r => setTimeout(r, 300));
        }

        // Move Title Back Up (Center -> Original Top)
        // We animate the container wrapper back to y: 0
        tl.to('.hero-content', {
            y: 0,
            duration: 1,
            ease: 'power3.inOut'
        });
        
        // After typing finishes & moves up, animate Subtitle, Description & CTA
        // We use the same timeline 'tl'
        tl.to('.hero-subtitle', {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power2.out'
        }, '-=0.5') // Start moving up/appearing slightly before full slide-up finishes? Or after?
                    // User said: "kalau animasinya dah selesai baru dinaikkan aja gpp"
                    // And "dimunculkan dari tengah... baru dinaikkan"
        .to('.hero-desc', { 
            y: 0, 
            opacity: 1,
            duration: 1
        }, '-=0.6')
        .to('.hero-cta .btn', { 
            // Reset common properties - handled by specific tween below
        }, '<')
        .to('.header', {
            opacity: 1,
            duration: 1,
            ease: 'power2.out'
        }, '-=0.5'); // Reveal header slightly before/during buttons

    // Individual button directions (from left and right)
    
    tl.fromTo('.hero-cta .btn:first-child', 
        { x: -50, opacity: 0 },
        { x: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        '-=0.8'
    )
    .fromTo('.hero-cta .btn:last-child', 
        { x: 50, opacity: 0 },
        { x: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        '<'); // Start at same time as previous button animation
    }
    
    runTyping();

    // Projects Stagger Animation with ScrollTrigger
    gsap.from('.project-card', {
        scrollTrigger: {
            trigger: '.projects-grid',
            start: 'top 80%', // start when top of grid hits 80% with viewport
            toggleActions: 'play none none reverse'
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2, // Stagger effect
        ease: 'power3.out'
    });

    // Contact Animation with ScrollTrigger
    gsap.from('.contact-content', {
        scrollTrigger: {
            trigger: '#contact',
            start: 'top 75%',
            toggleActions: 'play none none reverse'
        },
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out'
    });

    // Custom Scroll Snapping Logic
    // We calculate snap points based on section positions
    const sections = gsap.utils.toArray('section');
    
    ScrollTrigger.create({
        trigger: "body", 
        start: "top top",
        end: "bottom bottom",
        snap: {
            snapTo: (progress, self) => {
                const totalScroll = document.body.scrollHeight - window.innerHeight;
                
                // Map sections to 0-1 progress values
                const snapPoints = sections.map(section => {
                     // Get section's offset top relative to document
                     // Note: offsetTop is reliable if no transforms interfere heavily
                     return section.offsetTop / totalScroll;
                });
                
                // Add top (0) if not included (e.g. header)
                // Add bottom (1) for footer
                if (snapPoints[0] !== 0) snapPoints.unshift(0);
                snapPoints.push(1);

                // Find closest point
                const closest = snapPoints.reduce((prev, curr) => {
                    return (Math.abs(curr - progress) < Math.abs(prev - progress) ? curr : prev);
                });
                
                return closest;
            },
            duration: { min: 0.5, max: 1.5 },
            delay: 0, // Back to instant start
            ease: "power2.inOut" 
        }
    });

    // Background Animation
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];
    
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 2 + 1;
            this.color = `rgba(0, 153, 119, ${Math.random() * 0.3})`;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
    
    function initParticles() {
        particles = [];
        // Optimize particle count based on screen area
        const particleCount = Math.min(Math.floor((width * height) / 15000), 40); 
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    
    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        // Batch updates and draws
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        // Connect particles with optimized distance check
        ctx.lineWidth = 0.5;
        const maxDistSq = 150 * 150; // Squared threshold
        
        particles.forEach((p1, i) => {
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distSq = dx * dx + dy * dy;
                
                if (distSq < maxDistSq) {
                    const alpha = 0.1 * (1 - distSq / maxDistSq);
                    
                    if (alpha > 0.01) {
                         ctx.beginPath();
                         ctx.strokeStyle = `rgba(0, 153, 119, ${alpha})`;
                         ctx.moveTo(p1.x, p1.y);
                         ctx.lineTo(p2.x, p2.y);
                         ctx.stroke();
                    }
                }
            }
        });
        
        requestAnimationFrame(animate);
    }
    
    window.addEventListener('resize', () => {
        resize();
        initParticles();
    });
    
    resize();
    initParticles();
    animate();

    // --- TEXT FIRE EFFECT ---
    // Inject canvas into .gokil-text
    const gokilText = document.querySelector('.gokil-text');
    if (gokilText) {
        const fireCanvas = document.createElement('canvas');
        fireCanvas.style.position = 'absolute';
        // Expand canvas significantly beyond text bounds
        fireCanvas.style.top = '-50%'; // Reduced offset
        fireCanvas.style.left = '-50%';
        fireCanvas.style.width = '200%';
        fireCanvas.style.height = '200%'; // Reduced height (was 400%)
        fireCanvas.style.pointerEvents = 'none';
        fireCanvas.style.zIndex = '1'; // Ensure it's above text
        gokilText.appendChild(fireCanvas);
        
        const fCtx = fireCanvas.getContext('2d');
        let fParticles = [];
        let fireReqId;
        
        function resizeFire() {
            // Internal resolution matches visual size for sharpness
            fireCanvas.width = gokilText.offsetWidth * 2;
            fireCanvas.height = gokilText.offsetHeight * 2; // Matches 200% height
        }
        // Delay resize until fonts load? or just init immediately
        setTimeout(resizeFire, 100);
        window.addEventListener('resize', resizeFire);
        
        class TextFireParticle {
            constructor() {
                // Emit from center-bottom relative to the expanded canvas
                // Canvas width is 200% of text. Text is in the middle 50%.
                // We want particles to spawn in that middle 50%.
                const startX = fireCanvas.width * 0.25; // Left edge of text
                const endX = fireCanvas.width * 0.75;   // Right edge of text
                this.x = startX + Math.random() * (endX - startX);
                
                // Canvas Top -50% (0.5H). Text Height 1H. Text Bottom = 1H relative to text top.
                // In Canvas relative: 0.5H + 1H = 1.5H.
                // Canvas Height = 2H. 1.5 / 2 = 0.75 (Bottom of bounding box).
                // Visual Baseline is usually ~80% down the box.
                // 0.5H + 0.8H = 1.3H. 1.3 / 2 = 0.65.
                this.y = fireCanvas.height * 0.65; 
                
                this.vx = (Math.random() - 0.5) * 3;
                // Drastically reduce velocity and life to fit in 200% canvas height
                this.vy = -(Math.random() * 1.5 + 0.5); 
                
                this.size = Math.random() * 4 + 2; 
                this.life = Math.random() * 20 + 10; // Shorter life
                this.color = [0, Math.floor(Math.random() * 155 + 100), Math.floor(Math.random() * 100 + 50)];
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.life--;
                this.size *= 0.90; // Shrink faster
            }
            draw() {
                fCtx.globalCompositeOperation = 'lighter';
                fCtx.beginPath();
                fCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                const alpha = this.life / 40;
                fCtx.fillStyle = `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${alpha})`;
                fCtx.fill();
                fCtx.globalCompositeOperation = 'source-over';
            }
        }
        
        function animateTextFire() {
            fCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
            for(let i=0; i<3; i++) fParticles.push(new TextFireParticle());
            for (let i = fParticles.length - 1; i >= 0; i--) {
                let p = fParticles[i];
                p.update();
                p.draw();
                if (p.life <= 0 || p.size <= 0.1) fParticles.splice(i, 1);
            }
            fireReqId = requestAnimationFrame(animateTextFire);
        }
        
        gokilText.addEventListener('mouseenter', () => {
            fParticles = [];
            if (!fireReqId) animateTextFire();
        });
        
        gokilText.addEventListener('mouseleave', () => {
            cancelAnimationFrame(fireReqId);
            fireReqId = null;
            fCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
        });
        gokilText.addEventListener('mouseleave', () => {
            cancelAnimationFrame(fireReqId);
            fireReqId = null;
            fCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
        });
    }

    // --- PROJECT CARD 3D TILT ---
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Calculate rotation (center is 0,0)
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Max rotation degrees
            const maxRot = 10;
            
            // X position affects Y rotation (left/right tilts around Y axis)
            // Y position affects X rotation (up/down tilts around X axis)
            // Invert Y so up movement tilts up
            const rotY = ((x - centerX) / centerX) * maxRot;
            const rotX = -((y - centerY) / centerY) * maxRot;
            
            card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            // Reset
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
        });
    });
});
