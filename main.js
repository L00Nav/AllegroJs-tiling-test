class TileGrid
{
	constructor(sprite, grid = [[]])
	{
		this.tile = new Tile(sprite);
		this.grid = grid;
	}

	checkTile(x, y)
	{
		if(x < 0 ||
			x >= this.grid[0].length ||
			y < 0 ||
			y >= this.grid.length)
			return 1;

		return this.grid[y][x];
	}

	draw(canvas)
	{
		let sx = 0;
		let sy = 0;
		let rotMod = 0;
		let surr = 0;

		for(let y = 0; y < this.grid.length; y++)
		{
			for(let x = 0; x < this.grid[y].length; x++)
			{
				if(this.grid[y][x])
				{
					surr = 0;
					surr |= 1 * this.checkTile(x, y-1); //8
					surr |= 2 * this.checkTile(x-1, y-1); //7
					surr |= 4 * this.checkTile(x-1, y); //4
					surr |= 8 * this.checkTile(x-1, y+1); //1
					surr |= 16 * this.checkTile(x, y+1); //2
					surr |= 32 * this.checkTile(x+1, y+1); //3
					surr |= 64 * this.checkTile(x+1, y); //6
					surr |= 128 * this.checkTile(x+1, y-1); //9
					
					this.tile.draw(canvas, x*16 + 20, y*16 + 28, surr);
				}
			}
		}
	}

	toggleTile(mx, my)
	{
		if( mx/2 > 15 &&
			mx/32 < this.grid[0].length +1 &&
			my/2 > 15 &&
			my/32 < this.grid.length +1)
		{
			const x = Math.floor(mx / 32) - 1;
			const y = Math.floor(my / 32) - 1;
			this.grid[y][x] = Math.abs(this.grid[y][x] - 1);
		}
	}
}

class Tile
{
	constructor(sprite)
	{
		this.sprite = sprite;
	}

	draw(canvas, x, y, surr = 0) //surr - CCW starting from the top (87412369)
	{
		if(typeof surr != 'number')
			surr = 0;

		surr |= (surr & 1) << 8;

		let sx = 0;
		let sy = 0;
		let rotMod = 0;
		let surrQ = 0;

		//take an 8-bit 'array' indicating positions. Each set of 3 cells can be checked in a row counter-clockwise
		for(let i = 0; i < 4; i++)
		{
			surrQ = surr & (7 << (i*2));
			surrQ = surrQ >> (i*2);

			rotMod = 0;

			switch(surrQ)
			{
			case 1:
			case 3:
				rotMod = 1;
			case 4:
			case 6:
				sx = 8;
				sy = 0;
				break;
			case 5:
				sx = 0;
				sy = 8;
				break;
			case 7:
				sx = 8;
				sy = 8;
				break;
			default:
				sx = 0;
				sy = 0;
				break;
			}

			// draw
			rotate_blit(this.sprite, canvas, //source, dest
			sx, sy, //sx, sy
			x + (8 * Math.floor(i/2)), //dx
			y + (-8 * Math.floor(Math.abs(i-1.5))), //dy
			8, 8, //w, h
			90*(i+rotMod)); //angle
		}
	}
}

function rotate_blit(source,dest,sx,sy,dx,dy,w,h,angle)
{
	var u = source.w/2 - (w/2);
	var v = source.h/2 - (h/2);
	dest.context.save();
	dest.context.translate(dx,dy);
	dest.context.rotate(RAD(angle));
	dest.context.translate(-u,-v);
	dest.context.drawImage(source.canvas,sx,sy,w,h,0,0,w,h);
	dest.context.restore();
}




let omniTile;

let canvasBuffer;

let wWidth = 320;
let wHeight = 180;

/////////////////////////////////////////////////////////////////////////////////
/// Scenes
/////////////////////////////////////////////////////////////////////////////////

let currentScene;

const tilingScene = {
	grid: null,
	sprite: null,


	init()
	{
		this.grid = new TileGrid(omniTile, [
			[0,0,0,0,0,0,0,0,0,1,1,1,0,1,0],
			[0,0,0,0,0,0,0,0,0,0,1,1,1,1,0],
			[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
			[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],
			[0,0,0,0,0,0,0,0,0,0,0,1,0,0,0],
			[0,0,0,0,0,0,0,0,0,0,1,1,1,0,0],
			[0,0,0,0,0,0,0,0,0,0,0,1,0,0,0],
			[0,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
			[0,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
			[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
		]);
	},

	update()
	{
		if(mouse_pressed & 1)
			this.grid.toggleTile(mouse_x, mouse_y);
	},

	draw()
	{
		clear_to_color(canvasBuffer,makecol(0,0,0));
		rect(canvasBuffer, 15.5, 15.5, 240, 160, makecol(240,240,240), 1);

		this.grid.draw(canvasBuffer);
	},
};



/////////////////////////////////////////////////////////////////////////////////
/// main
/////////////////////////////////////////////////////////////////////////////////

function init1()
{
	allegro_init_all("canvas", 640, 360);
    omniTile = load_bmp('./omnitile.png');
	currentScene = tilingScene;
	canvasBuffer = create_bitmap(320, 180);document.getElementById("canvas").getContext("2d").imageSmoothingEnabled = false;
}

function init2() //sprite post-load init action
{
	tilingScene.init();
}

function main()
{
	init1();

	ready( function() {
		init2();

		loop(function(){
			currentScene.update();
			currentScene.draw();
			scaled_sprite(canvas, canvasBuffer, 320, 180, 2, 2);
		}, BPS_TO_TIMER(60));
	});

	return 0;
}
END_OF_MAIN(); 