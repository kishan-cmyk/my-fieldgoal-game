class FieldGoalGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.football = null;
        this.goalPost = null;
        this.field = null;
        this.ballVelocity = { x: 0, y: 0, z: 0 };
        this.ballLaunched = false;
        this.attemptsLeft = 3;
        this.successfulKicks = 0;
        this.gameActive = true;
        this.goalDetected = false; // Prevent multiple goal detections
        this.gravity = -0.015; // Reduced gravity for slower fall
        this.kickPower = 0.8; // Increased power to always reach goal posts
        
        // Wind system
        this.windActive = false;
        this.windDirection = { x: 0, y: 0 };
        this.windStrength = 0.005; // Even more reduced wind effect
        
        // Mouse swipe mechanics - direction-based
        this.mouseDown = false;
        this.mouseStart = { x: 0, y: 0 };
        this.mouseEnd = { x: 0, y: 0 };
        this.swipeThreshold = 10; // Very low threshold - any swipe works
        this.kickPower = 0.8; // Fixed power - always reaches goal posts
        this.maxKickHeight = 0.8; // Allow higher kicks for variety
        
        this.init();
        this.setupEventListeners();
        this.animate();
        
        // Generate initial wind for first attempt
        this.generateWind();
        
        // Create permanent wind instructions
        this.createWindInstructions();
    }
    
    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 8, 20); // Moved back and up for better view
        this.camera.lookAt(0, 2, -10); // Look more toward the goal posts
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('game-container').appendChild(this.renderer.domElement);
        
        // Add lighting
        this.setupLighting();
        
        // Create game objects
        this.createField();
        this.createGoalPost();
        this.createFootball();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);
    }
    
    createField() {
        // Create football field (green plane)
        const fieldGeometry = new THREE.PlaneGeometry(40, 60);
        const fieldMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 }); // Forest green
        this.field = new THREE.Mesh(fieldGeometry, fieldMaterial);
        this.field.rotation.x = -Math.PI / 2;
        this.field.receiveShadow = true;
        this.scene.add(this.field);
        
        // Add field markings
        this.addFieldMarkings();
    }
    
    addFieldMarkings() {
        // Center line
        const centerLineGeometry = new THREE.PlaneGeometry(40, 0.5);
        const lineMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const centerLine = new THREE.Mesh(centerLineGeometry, lineMaterial);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.y = 0.01;
        this.scene.add(centerLine);
        
        // Goal line (where the goal post is)
        const goalLineGeometry = new THREE.PlaneGeometry(40, 0.5);
        const goalLine = new THREE.Mesh(goalLineGeometry, lineMaterial);
        goalLine.rotation.x = -Math.PI / 2;
        goalLine.position.set(0, 0.01, -25);
        this.scene.add(goalLine);
    }
    
    createGoalPost() {
        this.goalPost = new THREE.Group();
        
        // Different widths for each attempt
        const postHeight = 10; // 10 feet high
        const postThickness = 0.2;
        const crossbarHeight = 3.33; // 10 feet high crossbar
        
        // Get width based on current attempt
        let postWidth;
        if (this.attemptsLeft === 3) {
            postWidth = 16; // Wide for first shot
        } else if (this.attemptsLeft === 2) {
            postWidth = 12; // Medium for second shot
        } else {
            postWidth = 6; // Even narrower for third shot
        }
        
        // Left vertical post
        const leftPostGeometry = new THREE.CylinderGeometry(postThickness, postThickness, postHeight, 8);
        const postMaterial = new THREE.MeshLambertMaterial({ color: 0xffff00 }); // Yellow
        const leftPost = new THREE.Mesh(leftPostGeometry, postMaterial);
        leftPost.position.set(-postWidth/2, postHeight/2, -25);
        leftPost.castShadow = true;
        this.goalPost.add(leftPost);
        
        // Right vertical post
        const rightPost = new THREE.Mesh(leftPostGeometry, postMaterial);
        rightPost.position.set(postWidth/2, postHeight/2, -25);
        rightPost.castShadow = true;
        this.goalPost.add(rightPost);
        
        // Horizontal crossbar (at 10 feet height)
        const crossbarGeometry = new THREE.CylinderGeometry(postThickness, postThickness, postWidth, 8);
        const crossbar = new THREE.Mesh(crossbarGeometry, postMaterial);
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(0, crossbarHeight, -25);
        crossbar.castShadow = true;
        this.goalPost.add(crossbar);
        
        // Add support structure (like real field goals)
        const supportGeometry = new THREE.CylinderGeometry(postThickness * 1.5, postThickness * 1.5, postHeight, 8);
        const supportMaterial = new THREE.MeshLambertMaterial({ color: 0x888888 }); // Gray
        const leftSupport = new THREE.Mesh(supportGeometry, supportMaterial);
        leftSupport.position.set(-postWidth/2 - 2, postHeight/2, -25);
        leftSupport.castShadow = true;
        this.goalPost.add(leftSupport);
        
        const rightSupport = new THREE.Mesh(supportGeometry, supportMaterial);
        rightSupport.position.set(postWidth/2 + 2, postHeight/2, -25);
        rightSupport.castShadow = true;
        this.goalPost.add(rightSupport);
        
        this.scene.add(this.goalPost);
        
        // Store goal post bounds for collision detection
        this.goalBounds = {
            left: -postWidth/2 - postThickness - 0.5, // Slightly more lenient
            right: postWidth/2 + postThickness + 0.5, // Slightly more lenient
            top: postHeight + postThickness + 0.5, // Slightly more lenient
            bottom: crossbarHeight - postThickness - 0.5, // Slightly more lenient
            z: -25
        };
        
        console.log('Goal bounds created:', this.goalBounds);
    }
    
    updateGoalPostWidth() {
        // Remove old goal post
        this.scene.remove(this.goalPost);
        
        // Create new goal post with updated width
        this.createGoalPost();
    }
    
    generateWind() {
        // Predetermined wind for each attempt
        if (this.attemptsLeft === 3) {
            // First kick: No wind
            this.windActive = false;
            this.windDirection = { x: 0, y: 0, name: 'None' };
        } else if (this.attemptsLeft === 2) {
            // Second kick: Wind to the right (East)
            this.windActive = true;
            this.windDirection = { x: 1, y: 0, name: 'East' };
        } else {
            // Third kick: Wind to the left (West)
            this.windActive = true;
            this.windDirection = { x: -1, y: 0, name: 'West' };
        }
    }
    
    createWindInstructions() {
        // Create permanent wind instructions in upper right
        const windInstructions = document.createElement('div');
        windInstructions.id = 'wind-instructions';
        windInstructions.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: #fff;
            padding: 15px;
            border-radius: 8px;
            font-size: 14px;
            line-height: 1.4;
            z-index: 1000;
            border: 2px solid #444;
            max-width: 250px;
        `;
        windInstructions.innerHTML = `
            <strong>🌪️ Wind Conditions:</strong><br>
            <br>
            <strong>1st Kick:</strong> No wind<br>
            <strong>2nd Kick:</strong> Wind blows right<br>
            <strong>3rd Kick:</strong> Wind blows left<br>
            <br>
            <em>Adjust your aim accordingly!</em>
        `;
        document.body.appendChild(windInstructions);
    }
    
    showWindNotification() {
        // Create or update wind notification
        let windNotification = document.getElementById('wind-notification');
        if (!windNotification) {
            windNotification = document.createElement('div');
            windNotification.id = 'wind-notification';
            windNotification.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                background: rgba(255, 255, 0, 0.9);
                color: #000;
                padding: 10px 15px;
                border-radius: 5px;
                font-weight: bold;
                z-index: 1000;
                border: 2px solid #ff6b00;
            `;
            document.body.appendChild(windNotification);
        }
        
        if (this.windActive) {
            windNotification.textContent = `🌪️ Wind: ${this.windDirection.name}`;
        } else {
            windNotification.textContent = `🌪️ Wind: None`;
        }
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            if (windNotification && windNotification.parentNode) {
                windNotification.parentNode.removeChild(windNotification);
            }
        }, 3000);
    }
    
    createFootball() {
        // Create football as an ellipsoid (scaled sphere)
        const ballGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const ballMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 }); // Brown
        this.football = new THREE.Mesh(ballGeometry, ballMaterial);
        
        // Scale to make it more football-like
        this.football.scale.set(1.5, 1, 1);
        this.football.position.set(0, 0.5, 10);
        this.football.castShadow = true;
        this.scene.add(this.football);
        
        // Store initial position for reset
        this.ballStartPosition = { x: 0, y: 0.5, z: 10 };
    }
    
    kickBall(height = 0.3) {
        if (!this.ballLaunched && this.gameActive) {
            this.ballLaunched = true;
            this.ballVelocity.z = -this.kickPower; // Fixed power
            this.ballVelocity.y = this.kickPower * height; // Upward component
            this.attemptsLeft--;
            this.updateScoreboard();
            
            // Update goal post width for next attempt
            this.updateGoalPostWidth();
        }
    }
    
    calculateKickFromSwipe() {
        if (!this.mouseDown) return;
        
        const deltaX = this.mouseEnd.x - this.mouseStart.x;
        const deltaY = this.mouseEnd.y - this.mouseStart.y;
        const swipeDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        if (swipeDistance < this.swipeThreshold) {
            return; // Swipe too short
        }
        
        // Calculate height based on vertical component of swipe (direction-based)
        const heightRatio = Math.abs(deltaY) / swipeDistance;
        const height = Math.min(heightRatio * 1.2, this.maxKickHeight);
        
        // Only apply sideways movement if the swipe is intentionally horizontal
        // Check if the swipe is more horizontal than vertical (for intentional sideways aiming)
        const horizontalRatio = Math.abs(deltaX) / swipeDistance;
        let sidewaysMovement = 0;
        
        if (horizontalRatio > 0.3) { // Only apply sideways if swipe is 30% or more horizontal
            const direction = deltaX / Math.abs(deltaX) || 0;
            sidewaysMovement = direction * this.kickPower * 0.2; // Reduced sideways component
        }
        
        this.ballVelocity.x = sidewaysMovement;
        this.kickBall(height);
    }
    
    updatePowerMeter() {
        if (!this.mouseDown) {
            document.getElementById('power-meter').textContent = 'Ready';
            return;
        }
        
        const deltaX = this.mouseEnd.x - this.mouseStart.x;
        const deltaY = this.mouseEnd.y - this.mouseStart.y;
        const swipeDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        if (swipeDistance < this.swipeThreshold) {
            document.getElementById('power-meter').textContent = 'Swipe to aim';
        } else {
            document.getElementById('power-meter').textContent = 'Release to kick';
        }
    }
    
    updateBallPhysics() {
        if (this.ballLaunched) {
            // Apply gravity
            this.ballVelocity.y += this.gravity;
            
            // Apply wind effect if active
            if (this.windActive) {
                this.ballVelocity.x += this.windDirection.x * this.windStrength;
                this.ballVelocity.y += this.windDirection.y * this.windStrength;
            }
            
            // Update position
            this.football.position.x += this.ballVelocity.x;
            this.football.position.y += this.ballVelocity.y;
            this.football.position.z += this.ballVelocity.z;
            
            // Debug: Log ball position when near goal
            if (this.football.position.z <= -20) {
                console.log('Ball near goal - Position:', this.football.position);
                console.log('Goal bounds:', this.goalBounds);
            }
            
            // Check for goal
            this.checkGoal();
            
            // Check if ball is out of bounds (adjusted for guaranteed distance)
            if (this.football.position.y < -3 || this.football.position.z < -40) {
                this.resetBall();
            }
        }
    }
    
    checkGoal() {
        const ballPos = this.football.position;
        
        // Check if ball is at goal post height and position
        // Ball must be at or past the goal line (z <= -25)
        // Ball must be between the posts (left and right bounds)
        // Ball must be above the crossbar (y >= crossbar height)
        // Ball must be below the top of the posts (y <= post height)
        if (!this.goalDetected && ballPos.z <= this.goalBounds.z && 
            ballPos.x >= this.goalBounds.left && 
            ballPos.x <= this.goalBounds.right && 
            ballPos.y >= this.goalBounds.bottom && 
            ballPos.y <= this.goalBounds.top) {
            
            console.log('GOAL! Ball position:', ballPos);
            this.goalDetected = true; // Prevent multiple detections
            this.successfulKicks++;
            this.updateScoreboard();
            
            // Add a small delay before resetting to ensure the goal is counted
            setTimeout(() => {
                this.resetBall();
            }, 100);
            
            // Check if game is over
            if (this.attemptsLeft === 0) {
                this.endGame();
            }
        } else if (ballPos.z <= this.goalBounds.z) {
            // Debug: Log when ball passes goal line but doesn't score
            console.log('Ball passed goal line but no score - Position:', ballPos);
            console.log('Goal bounds:', this.goalBounds);
            console.log('Checks:', {
                z: ballPos.z <= this.goalBounds.z,
                xLeft: ballPos.x >= this.goalBounds.left,
                xRight: ballPos.x <= this.goalBounds.right,
                yBottom: ballPos.y >= this.goalBounds.bottom,
                yTop: ballPos.y <= this.goalBounds.top
            });
        }
    }
    
    resetBall() {
        this.football.position.set(
            this.ballStartPosition.x,
            this.ballStartPosition.y,
            this.ballStartPosition.z
        );
        this.ballVelocity = { x: 0, y: 0, z: 0 };
        this.ballLaunched = false;
        this.goalDetected = false; // Reset goal detection flag
        this.windActive = false; // Reset wind
        
        // Check if game is over
        if (this.attemptsLeft === 0) {
            this.endGame();
        }
    }
    
    endGame() {
        this.gameActive = false;
        const messageElement = document.getElementById('message-content');
        const gameMessage = document.getElementById('game-message');
        
        if (this.successfulKicks >= 3) {
            messageElement.textContent = '🎉 CONGRATULATIONS! You won! 🎉';
            messageElement.className = 'win';
        } else {
            messageElement.textContent = `Game Over! You scored ${this.successfulKicks}/3 kicks.`;
            messageElement.className = 'lose';
        }
        
        gameMessage.classList.remove('hidden');
    }
    
    restartGame() {
        this.attemptsLeft = 3;
        this.successfulKicks = 0;
        this.gameActive = true;
        this.resetBall();
        
        // Generate wind for first attempt
        this.generateWind();
        
        this.updateScoreboard();
        
        // Reset goal post to wide width for first attempt
        this.updateGoalPostWidth();
        
        document.getElementById('game-message').classList.add('hidden');
    }
    
    updateScoreboard() {
        document.getElementById('attempts-left').textContent = this.attemptsLeft;
        document.getElementById('successful-kicks').textContent = this.successfulKicks;
        this.updatePowerMeter();
        
        // Update attempt indicator with wind information
        let attemptText = '';
        let windText = '';
        if (this.attemptsLeft === 3) {
            attemptText = 'First Attempt (Wide Goal)';
            windText = '🌪️ Wind: None';
        } else if (this.attemptsLeft === 2) {
            attemptText = 'Second Attempt (Medium Goal)';
            windText = '🌪️ Wind: East (blows right)';
        } else if (this.attemptsLeft === 1) {
            attemptText = 'Final Attempt (Narrow Goal)';
            windText = '🌪️ Wind: West (blows left)';
        }
        
        // Update the instructions to show current attempt and wind
        const instructions = document.getElementById('instructions');
        if (instructions) {
            instructions.innerHTML = `Click and drag to kick the football!<br>${attemptText}<br>${windText}<br>Any swipe will reach the goal - precision is key!`;
        }
    }
    
    setupEventListeners() {
        // Spacebar to kick (fallback)
        document.addEventListener('keydown', (event) => {
            if (event.code === 'Space') {
                event.preventDefault();
                this.kickBall();
            }
        });
        
        // Mouse swipe mechanics
        this.renderer.domElement.addEventListener('mousedown', (event) => {
            if (!this.ballLaunched && this.gameActive) {
                this.mouseDown = true;
                this.mouseStart.x = event.clientX;
                this.mouseStart.y = event.clientY;
                
                // Generate wind when user starts their swipe
                this.generateWind();
                this.showWindNotification();
            }
        });
        
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            if (this.mouseDown) {
                this.mouseEnd.x = event.clientX;
                this.mouseEnd.y = event.clientY;
                this.updatePowerMeter();
            }
        });
        
        this.renderer.domElement.addEventListener('mouseup', (event) => {
            if (this.mouseDown) {
                this.mouseEnd.x = event.clientX;
                this.mouseEnd.y = event.clientY;
                this.calculateKickFromSwipe();
                this.mouseDown = false;
            }
        });
        
        // Touch support for mobile devices
        this.renderer.domElement.addEventListener('touchstart', (event) => {
            event.preventDefault();
            if (!this.ballLaunched && this.gameActive) {
                this.mouseDown = true;
                this.mouseStart.x = event.touches[0].clientX;
                this.mouseStart.y = event.touches[0].clientY;
                
                // Generate wind when user starts their swipe
                this.generateWind();
                this.showWindNotification();
            }
        });
        
        this.renderer.domElement.addEventListener('touchmove', (event) => {
            event.preventDefault();
            if (this.mouseDown) {
                this.mouseEnd.x = event.touches[0].clientX;
                this.mouseEnd.y = event.touches[0].clientY;
                this.updatePowerMeter();
            }
        });
        
        this.renderer.domElement.addEventListener('touchend', (event) => {
            event.preventDefault();
            if (this.mouseDown) {
                this.calculateKickFromSwipe();
                this.mouseDown = false;
            }
        });
        
        // Restart button
        document.getElementById('restart-button').addEventListener('click', () => {
            this.restartGame();
        });
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.updateBallPhysics();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the game when the page loads
window.addEventListener('load', () => {
    new FieldGoalGame();
});
