var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { AnimatedSprite, Application, Assets, Texture } from 'pixi.js';
(() => __awaiter(void 0, void 0, void 0, function* () {
    // Create a new application
    const app = new Application();
    // Initialize the application
    yield app.init({ autoStart: false, resizeTo: window });
    // Append the application canvas to the document body
    document.body.appendChild(app.canvas);
    // Load the animation sprite sheet
    const spritesheet = yield Assets.load('https://pixijs.com/assets/spritesheet/0123456789.json');
    // Create an array to store the textures
    const textures = [];
    let i;
    for (i = 0; i < 10; i++) {
        const framekey = `0123456789 ${i}.ase`;
        const texture = Texture.from(framekey);
        const time = spritesheet.data.frames[framekey].duration;
        textures.push({ texture, time });
    }
    const scaling = 4;
    // Create a slow AnimatedSprite
    const slow = new AnimatedSprite(textures);
    slow.anchor.set(0.5);
    slow.scale.set(scaling);
    slow.animationSpeed = 0.5;
    slow.x = (app.screen.width - slow.width) / 2;
    slow.y = app.screen.height / 2;
    slow.play();
    app.stage.addChild(slow);
    // Create a fast AnimatedSprite
    const fast = new AnimatedSprite(textures);
    fast.anchor.set(0.5);
    fast.scale.set(scaling);
    fast.x = (app.screen.width + fast.width) / 2;
    fast.y = app.screen.height / 2;
    fast.play();
    app.stage.addChild(fast);
    // Start animating
    app.start();
}))();
// const toggleButton = document.getElementById("toggleBtn") as HTMLButtonElement;
// const body = document.body;
// let isLightTheme: boolean = true;
// const toggleTheme = (): void => {
//     if (isLightTheme) {
//         body.classList.remove("light");
//         body.classList.add("dark")
//     } else {
//         body.classList.add("dark");
//         body.classList.remove("light");
//     }
//     isLightTheme = !isLightTheme;
// };
// toggleButton.addEventListener("click", toggleTheme);
