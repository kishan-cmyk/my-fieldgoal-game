# 3D Field Goal Game

A 3D football field goal game built with Three.js where players attempt to kick a football through traditional field goal posts.

## 🎮 Game Description

The player attempts to kick a football through a traditional field goal post. The football is represented as a 3D oval (ellipsoid), and the field goal post is modeled in the traditional "H" shape with two vertical posts connected by a horizontal crossbar.

## 🎯 Gameplay

- **Objective**: Score 3 out of 3 successful kicks to win
- **Controls**: Press the **SPACEBAR** to kick the football
- **Physics**: The ball follows realistic physics with gravity pulling it down
- **Scoring**: A successful kick occurs when the ball passes between the posts and above the crossbar

## 🏈 Game Features

- **3D Graphics**: Built with Three.js for immersive 3D experience
- **Realistic Physics**: Gravity and projectile motion simulation
- **Score Tracking**: Real-time display of attempts left and successful kicks
- **Visual Feedback**: Win/lose messages with restart functionality
- **Responsive Design**: Adapts to different screen sizes
- **Modern UI**: Clean, modern interface with glassmorphism effects

## 🚀 How to Run

1. **Download/Clone** the project files to your local machine
2. **Open** `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)
3. **No server required** - the game runs entirely in the browser

## 🎮 How to Play

1. **Start the Game**: The game begins automatically when you load the page
2. **Position**: The football starts in front of you, positioned to kick toward the goal posts
3. **Kick**: Press the **SPACEBAR** to launch the football
4. **Aim**: Try to get the ball through the yellow goal posts
5. **Score**: You have 3 attempts to score 3 successful kicks
6. **Win**: Score 3 out of 3 kicks to win the game
7. **Restart**: Click "Play Again" to start a new game

## 🛠 Technical Details

### Technologies Used
- **Three.js**: 3D graphics and rendering
- **HTML5**: Game structure
- **CSS3**: Styling and animations
- **JavaScript**: Game logic and physics

### Game Components
- **Football**: 3D ellipsoid (scaled sphere) with brown color
- **Goal Posts**: Traditional "H" shape with yellow color
- **Field**: Green football field with white markings
- **Physics**: Gravity simulation and collision detection
- **UI**: Scoreboard, instructions, and game messages

### Physics System
- **Gravity**: Constant downward force (-0.02 units/frame)
- **Kick Power**: Forward velocity (0.8 units/frame) with upward component
- **Collision Detection**: Precise goal post boundary checking
- **Out of Bounds**: Ball resets when it goes too low or too far

## 🎨 Visual Features

- **Lighting**: Ambient and directional lighting with shadows
- **Materials**: Lambert materials for realistic light interaction
- **Colors**: Sky blue background, green field, yellow goal posts, brown football
- **Shadows**: Real-time shadow casting for depth and realism
- **UI Design**: Glassmorphism effects with blur and transparency

## 🔧 Customization

You can easily modify the game by editing the JavaScript file:

- **Ball Physics**: Adjust `gravity` and `kickPower` values
- **Goal Size**: Modify `postHeight` and `postWidth` in `createGoalPost()`
- **Visuals**: Change colors, materials, and lighting
- **Game Rules**: Modify attempts, win conditions, or scoring

## 📱 Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Any modern browser with WebGL support

## 🎯 Tips for Success

1. **Timing**: Wait for the ball to reset before each kick
2. **Aiming**: The goal posts are centered, so aim straight ahead
3. **Power**: Each kick has the same power, so focus on timing
4. **Practice**: The physics are consistent, so you can learn the trajectory

Enjoy the game! 🏈
