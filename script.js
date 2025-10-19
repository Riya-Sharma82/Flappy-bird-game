 // --- GAME CONSTANTS ---
        const BIRD_SIZE = 40;
        const PIPE_WIDTH = 60;
        const PIPE_GAP_HEIGHT = 180; 
        const MIN_PIPE_HEIGHT = 80;
        const BOUNCE_DAMPING = -0.7;
        const GROUND_HEIGHT = 50; // Used for floor collision 

        // --- GAME VARIABLES ---
        const bird = document.getElementById('bird');
        const gameContainer = document.getElementById('game-container');
        const scoreDisplay = document.getElementById('score');
        const highScoreDisplay = document.getElementById('high-score');

        let birdTop = 250;
        let birdVelocity = 0; 
        let gravity = 2;
        let gameSpeed = 2.0; 
        let isGameOver = true;
        let score = 0;
        let highScore = 0;
        
        let gameInterval; 
        let pipeInterval; 

        // --- CORE FUNCTIONS ---
        function loadHighScore() {
            const savedScore = localStorage.getItem('flappyHighScore');
            highScore = savedScore ? parseInt(savedScore) : 0;
            highScoreDisplay.textContent = highScore;
        }
        
        function createPipes() {
            // Use the actual current height of the container
            const currentGameHeight = gameContainer.offsetHeight;
            
            const maxHeight = currentGameHeight - PIPE_GAP_HEIGHT - MIN_PIPE_HEIGHT - GROUND_HEIGHT; // Pipe max height is limited by the ground
            const topPipeHeight = Math.floor(Math.random() * (maxHeight - MIN_PIPE_HEIGHT + 1)) + MIN_PIPE_HEIGHT;

            const bottomPipeHeight = currentGameHeight - topPipeHeight - PIPE_GAP_HEIGHT - GROUND_HEIGHT;
            const bottomPipeTop = topPipeHeight + PIPE_GAP_HEIGHT;

            const topPipe = document.createElement('div');
            topPipe.classList.add('pipe', 'pipe-top');
            topPipe.style.height = `${topPipeHeight}px`;
            topPipe.style.left = `${gameContainer.offsetWidth}px`;
            topPipe.dataset.passed = 'false';
            gameContainer.appendChild(topPipe);

            const bottomPipe = document.createElement('div');
            bottomPipe.classList.add('pipe', 'pipe-bottom');
            bottomPipe.style.height = `${bottomPipeHeight}px`;
            bottomPipe.style.top = `${bottomPipeTop}px`;
            bottomPipe.style.left = `${gameContainer.offsetWidth}px`;
            gameContainer.appendChild(bottomPipe);
        }

        function applyGravity() {
            birdVelocity += gravity;
            birdTop += birdVelocity;
            bird.style.top = birdTop + "px";
        }
        
        function checkCollision() {
            const currentGameHeight = gameContainer.offsetHeight;

            // 1. CHECK FOR BOUNCE (Soft Boundaries)
            
            // Check bottom boundary (ground bounce - adjusted for GROUND_HEIGHT)
            if (birdTop >= currentGameHeight - BIRD_SIZE - GROUND_HEIGHT) {
                birdTop = currentGameHeight - BIRD_SIZE - GROUND_HEIGHT; // Reset position to ground surface
                birdVelocity *= BOUNCE_DAMPING; // Reverse and dampen velocity
            }
            
            // Check top boundary (ceiling bounce)
            if (birdTop < 0) {
                birdTop = 0; // Reset position to boundary
                birdVelocity *= BOUNCE_DAMPING; // Reverse and dampen velocity
            }
            
            // 2. CHECK FOR PIPE COLLISION (Hard Boundary - Game Over)
            const pipes = document.querySelectorAll(".pipe");
            const birdRect = bird.getBoundingClientRect();
            
            for (const pipe of pipes) {
                const pipeRect = pipe.getBoundingClientRect();
                
                // Simplified AABB collision check
                if (
                    birdRect.left < pipeRect.left + pipeRect.width &&
                    birdRect.left + birdRect.width > pipeRect.left &&
                    birdRect.top < pipeRect.top + pipeRect.height &&
                    birdRect.top + birdRect.height > pipeRect.top
                ) {
                    endGame();
                    return true;
                }
            }
            return false;
        }

        function movePipes() {
            const pipes = document.querySelectorAll(".pipe");
            pipes.forEach(pipe => {
                let pipeLeft = parseFloat(pipe.style.left);
                
                pipeLeft -= gameSpeed;
                pipe.style.left = pipeLeft + "px";

                if (pipeLeft + PIPE_WIDTH < bird.offsetLeft && pipe.classList.contains('pipe-top') && pipe.dataset.passed === 'false') {
                    score++;
                    scoreDisplay.textContent = score;
                    pipe.dataset.passed = 'true'; 
                }

                if (pipeLeft < -PIPE_WIDTH) {
                    pipe.remove();
                }
            })
        }
        
        // --- GAME CONTROL ---

        function gameLoop() {
            if (isGameOver) return;
            
            applyGravity(); 
            movePipes();    
            checkCollision();
            
            // Apply rotation based on velocity for flight realism
            let rotation = Math.min(45, Math.max(-90, birdVelocity * 3));
            bird.style.transform = `rotate(${rotation}deg)`;
        }
        
        function handleJump(e) {
            if (isGameOver) {
                initializeGame();
                return;
            }
            if (e.type === 'keydown' && e.code !== 'Space') return;
            
            birdVelocity = -18; 
        }

        function initializeGame() {
            if (gameInterval) clearInterval(gameInterval);
            if (pipeInterval) clearInterval(pipeInterval); 
            
            // Recalculate bird's starting position based on new container height
            birdTop = gameContainer.offsetHeight / 2;
            birdVelocity = 0;
            score = 0;
            isGameOver = false;
            bird.style.top = birdTop + "px";
            bird.style.transform = 'rotate(0deg)';
            scoreDisplay.textContent = score;
            
            const msgBox = document.getElementById('message-box');
            if (msgBox) msgBox.remove();
            
            document.querySelectorAll('.pipe').forEach(p => p.remove());

            gameInterval = setInterval(gameLoop, 20); 
            pipeInterval = setInterval(createPipes, 2200); 
            
            createPipes();
        }
        
        function endGame() {
            isGameOver = true;
            if (gameInterval) clearInterval(gameInterval);
            if (pipeInterval) clearInterval(pipeInterval); 
            
            const messageBox = document.createElement('div');
            messageBox.id = 'message-box';
            messageBox.innerHTML = `
                <h2 style="color: red; margin: 0 0 10px;">Game Over!</h2>
                <p style="margin: 0 0 15px; font-size: 1.2em;">Final Score: ${score}</p>
                <button onclick="initializeGame()" style="padding: 10px 20px; background-color: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; border-radius: 8px;">
                    Restart
                </button>
            `;
            gameContainer.appendChild(messageBox);
        }

        // Initial setup on load
        window.onload = function() {
            document.addEventListener('keydown', handleJump);
            gameContainer.onclick = handleJump;
            
            endGame(); 
            document.querySelector('#message-box h2').textContent = 'Welcome to Flappy Bird!';
            document.querySelector('#message-box p').textContent = 'Click or Press SPACE to start';
        }