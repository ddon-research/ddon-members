var fps = 30;

var stageWidth;
var stageHeight;
var beforeStageW = 0;
var beforeStageH = 0;


//=================================================================================
// 炎
//=================================================================================
var fireCvs;	//炎用キャンバス
var fireCtx;	//2dContext

var fireCvsHeight = 500;

var filmImg;	//炎アニメ連続画像
var filmPath = 'img/film_fire_180x100_45f.png';
var frameW = 180;
var frameH = 100;
var frameNum = 45;

var smokeImg;	//煙画像
var smokePath = 'img/smoke.png';

var sparkNum;
var sparkMax;
var density = 5;	//100px×100px辺り5個

var fireAnimCount = 0;


//炎 初期処理
var initFire = function() {

	//炎用キャンバス生成
	var element = document.createElement("canvas");
	element.id = "fire";

	var objBody = document.getElementsByTagName("body").item(0);
	fireCvs = objBody.insertBefore(element, objBody.children[1]);

	//ウィンドウサイズ設定
	stageWidth = window.innerWidth ? window.innerWidth : document.documentElement.clientWidth;
	stageHeight = window.innerHeight ? window.innerHeight : document.documentElement.clientHeight;
	fireCvs.width = stageWidth;
	fireCvs.height = fireCvsHeight;
	
	fireCtx = fireCvs.getContext("2d");
	
	sparkMax = Math.round(stageWidth * fireCvsHeight * density / 1000000);
	sparkNum = 0;

	//火の粉生成
	for (var i=0; i<sparkMax; i++) Sparks.add(new Spark());
	
	smokeImg = new Image();
	smokeImg.src = smokePath;

	filmImg = new Image();
	filmImg.src = filmPath;
	filmImg.onload = function(){
		enterFrame.addListener(fire_anim);
	}
};

//火の粉
function Spark() {
	this.x = Math.random() * stageWidth;
	this.y = fireCvsHeight + Math.random() * 400;
	this.SIZE = this.y / 200 + Math.random() * 4;

	this._omega = (Math.random()*2-1)*Math.PI/16;
	this._moveTheta = 0;
	this._moveSpeed = Math.random()*2 - 8;
	
	this._theta = Math.random()*Math.PI*2;
	this._Ax = 1;
	this._Ay = Math.random();
	this._Az = Math.random()*2 - 1;
	var _l = Math.sqrt(this._Ax*this._Ax+this._Ay*this._Ay+this._Az*this._Az);
	this._Ax /= _l;
	this._Ay /= _l;
	this._Az /= _l;
	var _s = Math.sqrt(this._Ax*this._Ax+this._Ay*this._Ay);
	if (_s == 0) { // then A == ( 0, 0, -1 );
		this._Bx = 1.0; this._By = 0.0; this._Bz = 0.0;
		this._Cx = 0.0; this._Cy = 1.0; this._Cz = 0.0;
	} else {
		this._Bx = this._Ay; this._By = -this._Ax; this._Bz = 0;
		this._Cx = this._Ax*this._Az; this._Cy = this._Ay*this._Az; this._Cz = -(_s*_s);
		this._Bx /= _s; this._By /= _s;
		this._Cx /= _s*_l; this._Cy /= _s*_l; this._Cz /= _s*_l;
	}
	this.id = Spark.initID;
	Spark.initID++;
	sparkNum++;
}
Spark.initID = 0;
Spark.prototype = {
	get rotation3D() {
		return this._theta - (Math.PI*2)*Math.floor(this._theta/(Math.PI*2));
	},
	set rotation3D(theta) {
		this._theta = theta - (Math.PI*2)*Math.floor(theta/(Math.PI*2));
		var _cos = Math.cos(this._theta);
		var _sin = Math.sin(this._theta);
		
		var _Fx = this._Ax*this._Ax+(this._Bx*this._Bx+this._Cx*this._Cx)*_cos;
		var _Fy = this._Ax*this._Ay+(this._Bx*this._By+this._Cx*this._Cy)*_cos+(this._Bx*this._Cy-this._Cx*this._By)*_sin;
		var _Fz = this._Ax*this._Az+(this._Bx*this._Bz+this._Cx*this._Cz)*_cos-(this._Bx*this._Cz-this._Cx*this._Bz)*_sin;

		var _Gx = this._Ax*this._Ay+(this._By*this._Bx+this._Cy*this._Cz)*_cos+(this._By*this._Cx-this._Cy*this._Bx)*_sin;
		var _Gy = this._Ay*this._Ay+(this._By*this._By+this._Cy*this._Cy)*_cos;
		var _Gz = this._Ay*this._Az+(this._By*this._Bz+this._Cy*this._Cz)*_cos+(this._By*this._Cz-this._Cy*this._Bz)*_sin;

		fireCtx.fillStyle = 'rgba(255,128,32,0.8)';
		
		fireCtx.beginPath();
		fireCtx.lineTo(this.x+-_Fx*this.SIZE/2+_Gx*this.SIZE/2, this.y+-_Fy*this.SIZE/2+_Gy*this.SIZE/2);
		fireCtx.lineTo(this.x+-_Fx*this.SIZE/2-_Gx*this.SIZE/2, this.y+-_Fy*this.SIZE/2-_Gy*this.SIZE/2);
		fireCtx.lineTo(this.x+_Fx*this.SIZE/2-_Gx*this.SIZE/2, this.y+_Fy*this.SIZE/2-_Gy*this.SIZE/2);
		fireCtx.lineTo(this.x+_Fx*this.SIZE/2+_Gx*this.SIZE/2, this.y+_Fy*this.SIZE/2+_Gy*this.SIZE/2);
		fireCtx.closePath();
		fireCtx.fill();
	},

	move: function() {
		this.SIZE = this.SIZE * 0.98;

		this.rotation3D = this.rotation3D + this._omega;
		
		this.x += this._moveSpeed * Math.sin(this._moveTheta) + 3;
		this.y += this._moveSpeed * Math.cos(this._moveTheta) - 3;
		this._moveTheta += (Math.random() * 2 - 1) * Math.PI/12;
		if (this._moveTheta < -Math.PI/2) {
			this._moveTheta = -Math.PI - this._moveTheta;
		}
		if (this._moveTheta > Math.PI/2) {
			this._moveTheta = Math.PI - this._moveTheta;
		}

		//左右ループ
		if (this.x > stageWidth)  this.x -= stageWidth;
		if (this.x < 0)  this.x += stageWidth;
		if (this.SIZE < 1) Sparks.remove(this.id);
	},

	cut: function() {
		if ((this.x > stageWidth) || (this.x < 0) || (this.y > fireCvsHeight) || (this.y < 0)) Sparks.remove(this.id);
	}
};

var Sparks = function() {};
Sparks.data = {};
Sparks.add = function(spark) {
	Sparks.data[spark.id] = spark;
};
Sparks.remove = function(sparkID) {
	delete Sparks.data[sparkID];
	sparkNum--;
};

//煙
function Smoke(x) {
	this.x = x;
	this.y = fireCvsHeight;
	this.SIZE = 100;
	this.alpha = 1;
	this.moveX = Math.random()*2 - 1;

	this.id = Smoke.initID;
	Smoke.initID++;
}
Smoke.initID = 0;
Smoke.prototype = {
	move: function() {
		this.x += this.moveX;
		this.y -= 6 + Math.random() * 10;

		fireCtx.save();
		fireCtx.globalAlpha = this.alpha/2;
		fireCtx.drawImage(smokeImg, this.x-this.SIZE/2, this.y-this.SIZE/2, this.SIZE, this.SIZE);
		fireCtx.restore();

		//左右ループ
		if (this.x > stageWidth)  this.x -= stageWidth;
		if (this.x < 0)  this.x += stageWidth;

		//this.SIZE = this.SIZE * 1.02;
		this.alpha = this.alpha - 0.025;
		if (this.alpha < 0) Smokes.remove(this.id);
	},

	cut: function() {
		if ((this.x > stageWidth) || (this.x < 0) || (this.y > fireCvsHeight) || (this.y < 0)) Smokes.remove(this.id);
	}
};

var Smokes = function() {};
Smokes.data = {};
Smokes.add = function(smoke) {
	Smokes.data[smoke.id] = smoke;
};
Smokes.remove = function(smokeID) {
	delete Smokes.data[smokeID];
};

//=========================
/* 炎アニメーション */
var fire_anim = function() {

	//キャンバス初期化
	if (windowResizeFlg) {
		fireCvs.width = stageWidth;
		fireCvs.height = fireCvsHeight;

		for (var spark in Sparks.data) {
			Sparks.data[spark].cut();
		}
		sparkMax = Math.round(stageWidth * fireCvsHeight * density / 10000);

		for (var smoke in Smokes.data) {
			Smokes.data[smoke].cut();
		}

		windowResizeFlg = false;
	}
	//画面消去
	fireCtx.clearRect(0,0,stageWidth,fireCvsHeight);

	if (stageHeight>459) {

		//火の粉補充
		for (var i=sparkNum; i<sparkMax; i++) {
			Sparks.add(new Spark());
		}

		//煙補充
		if (stageHeight>800) {
			Smokes.add(new Smoke(stageWidth+Math.random()*200));
			Smokes.add(new Smoke(stageWidth-Math.random()*200));
		}

		//炎グラデーション
		var grad = fireCtx.createLinearGradient(0,0,0,fireCvsHeight);
		grad.addColorStop(0.75,'rgba(255,0,0,0)');
		grad.addColorStop(0.95,'rgba(255,0,0,0.1)');
		grad.addColorStop(1,'rgba(255,128,0,0.3)');
		fireCtx.fillStyle = grad;
		fireCtx.fillRect(0,0,stageWidth,fireCvsHeight);

		//煙表示更新
		for (var smoke in Smokes.data) {
			Smokes.data[smoke].move();
		}

		//炎描画更新
		fireAnimCount++;

		var frameCvs = document.createElement("canvas");	//コマ切り出し用キャンバス
		var frameCtx = frameCvs.getContext("2d");		//2dContext

		var layerCvs = document.createElement("canvas");	//ループ炎レイヤーキャンバス
		var layerCtx = layerCvs.getContext("2d");		//2dContext

		var sx, sy, sw, sh;
		var dx, dy, dw, dh;
		var margin = 2;

		/* 炎レイヤー */
		sx = 0;
		sy = fireAnimCount%frameNum * frameH;
		sw = frameW;
		sh = frameH;
		dx = 0;
		dy = 0;
		dw = frameW * 1.5;
		dh = frameH * 2;

		//炎アニメ連続画像コマ切り出し
		frameCvs.width = dw;
		frameCvs.height = dh;
		frameCtx.clearRect(0, 0, dw, dh);
		frameCtx.drawImage(filmImg, sx, sy+2, sw, sh-2, dx, dy, dw, dh);

		//ループ炎波レイヤー作成
		layerCvs.width = stageWidth;
		layerCvs.height = dh;

		var waveL = dw * 0.2;	//波長（横ずれ最大値）
		var waveA = dh * 0.25;	//振幅（縦ずれ最大値）
		var waveF = 3;	//振動数
		var totalX = -waveL;
		while (totalX < stageWidth+waveL){

			var deg1 = totalX + waveF * fireAnimCount;
			var red1 = deg1 * Math.PI / 180.0;
			var x1 = Math.ceil(totalX + waveL * Math.cos(red1));
			var y1 = (1 + Math.cos(red1)) * waveA;

			totalX = totalX + dw;

			var deg2 = totalX + waveF * fireAnimCount;
			var red2 = deg2 * Math.PI / 180.0;
			var x2 = Math.ceil(totalX + waveL * Math.cos(red2));
			var y2 = (1 + Math.cos(red2)) * waveA;

			layerCtx.save();
			var a = (x2-x1) / dw;	//水平方向の伸縮倍数
			var b = (y2-y1) / dw;	//垂直方向の傾斜率
			var c = 0;		//水平方向の傾斜率
			var d = 1;		//垂直方向の伸縮倍数
			var e = x1;		//水平方向の移動距離
			var f = y1;		//垂直方向の移動距離
			layerCtx.setTransform(a,b,c,d,e,f);
			layerCtx.drawImage(frameCvs, 0, 0);
			layerCtx.restore();
		}
		fireCtx.drawImage(layerCvs, 0, margin, stageWidth, dh-margin, 0, fireCvsHeight-(dh-margin), stageWidth, (dh-margin));

		//火の粉表示更新
		for (var spark in Sparks.data) {
			Sparks.data[spark].move();
		}
	}
};



//=================================================================================
// 放射光
//=================================================================================
var haloElements;

//放射光 初期処理
var initHalo = function() {
	haloElements = document.getElementsByClassName('halo');

	for (var i=0; i<haloElements.length; i++) {
		//Halos.add(new Halo(haloElements[i]));
		new Halo(haloElements[i]);
	}
	enterFrame.addListener(halo_anim);
};

//放射光
var Halo = (function() {
	function Halo(elem) {
		this.id = Halo.initID;
		Halo.initID++;

		this.reflectionRoopCnt = 60;
		this.reflectionMaxCnt = 20;
		this.count = 0;

		var self = this;
		this.image = new Image();
		this.image.src = elem.src;

		//画像読み込み完了
		this.image.addEventListener('load', function() {
			self.cvs = document.createElement('canvas');	//キャンバス
			self.ctx = self.cvs.getContext('2d');		//2dContext

			//image要素をcanvasでラップ
			var next = elem.nextSibling;
			var parent = elem.parentNode;
			parent.removeChild(elem);
			parent.insertBefore(self.cvs, next);
			self.cvs.appendChild(elem);

			//self.cvs.setAttribute('id', elem.getAttribute('id'));

			self.o_width = self.image.naturalWidth;
			self.o_height = self.image.naturalHeight;

			self.width = elem.width ? elem.width : self.o_width;
			self.height = elem.height ? elem.height : self.o_height;

			self.c_width = self.width>self.height ? self.width : self.height;
			self.c_height = self.c_width;

			self.cvs.width = self.c_width;
			self.cvs.height = self.c_height;

			//放射光画像描画
			self.lightCvs = document.createElement("canvas");	//放射光画像用キャンバス
			self.lightCtx = self.lightCvs.getContext('2d');		//2dContext
			self.lightCvs.width = self.c_width;
			self.lightCvs.height = self.c_height;
			var X0 = self.c_width/2;
			var Y0 = self.c_height/2;
			for (var i=0; i<180; i++) {
				var A = i * 2;
				var R = (Math.random() * 0.5) * self.c_width;

				var P0X = X0 + Math.cos(A * Math.PI/180 - Math.PI/2) * R;
				var P0Y = Y0 + Math.sin(A * Math.PI/180 - Math.PI/2) * R;

				var A1 = A + Math.random() * 3 + 3;
				var P1X = X0 + Math.cos(A1 * Math.PI/180 - Math.PI/2) * R;
				var P1Y = Y0 + Math.sin(A1 * Math.PI/180 - Math.PI/2) * R;

				var A2 = A - Math.random() * 3 - 3;
				var P2X = X0 + Math.cos(A2 * Math.PI/180 - Math.PI/2) * R;
				var P2Y = Y0 + Math.sin(A2 * Math.PI/180 - Math.PI/2) * R;

				var grad = self.lightCtx.createLinearGradient(X0,Y0, P0X,P0Y);
				grad.addColorStop(0,'rgba(255,240,180,0.4)');
				grad.addColorStop(1,'rgba(255,180,64,0)');

				self.lightCtx.fillStyle = grad;

				self.lightCtx.beginPath();
				self.lightCtx.moveTo(X0, Y0);
				self.lightCtx.lineTo(P1X, P1Y);
				self.lightCtx.lineTo(P2X, P2Y);
				self.lightCtx.closePath();

				self.lightCtx.fill();
			}
			
			/* 星インスタンス管理 */
			self.Blinks = function() {};
			self.Blinks.data = {};
			var Blinks = self.Blinks;
			self.Blinks.add = function(blink) {
				Blinks.data[blink.id] = blink;
			};
			self.Blinks.remove = function(blinkID) {
				delete Blinks.data[blinkID];
			};

			Halos.add(self);
		}, false);

		//画像読み込み失敗
		this.image.addEventListener('error', function() {
			Halos.remove(self.id);
		}, false);

	}
	Halo.initID = 0;
	Halo.prototype = {
		update: function() {
			this.count++;
			this.ctx.clearRect(0, 0, this.c_width, this.c_height);

			/* 放射光描画 */
			this.ctx.save();
			//this.ctx.globalCompositeOperation = "lighter";
			this.ctx.translate(this.c_width/2, this.c_height/2);
			this.ctx.rotate(this.count * Math.PI / 1800);
			this.ctx.translate(-this.c_width/2, -this.c_height/2);
			this.ctx.drawImage(this.lightCvs, 0, 0, this.c_width, this.c_height);
			this.ctx.restore();

			this.ctx.save();
			this.ctx.globalCompositeOperation = "lighter";
			this.ctx.translate(this.c_width/2, this.c_height/2);
			this.ctx.rotate(-this.count * Math.PI / 1080);
			this.ctx.translate(-this.c_width/2, -this.c_height/2);
			this.ctx.drawImage(this.lightCvs, 0, 0, this.c_width, this.c_height);
			this.ctx.restore();


			//星描画
			if (Math.random()>0.7) this.Blinks.add(new Blink(this));	//ランダム生成 7:3
			for (var blink in this.Blinks.data) this.Blinks.data[blink].update();


			/* 反射イメージ描画 */
			var reflectionCanvas = document.createElement('canvas');
			var reflectionCtx = reflectionCanvas.getContext('2d');
			reflectionCanvas.width = this.o_width;
			reflectionCanvas.height = this.o_height;
			if(this.count % this.reflectionRoopCnt < this.reflectionMaxCnt) {
				reflectionCtx.drawImage(this.image, 0, 0, this.o_width, this.o_height);
				var gradW = 250;
				var gradH = 100;
				var x = (this.count % this.reflectionRoopCnt) / this.reflectionMaxCnt * (this.o_width + gradW + (this.o_width + gradH) * gradH / gradW);
				var grad = reflectionCtx.createLinearGradient(x - gradW, -gradH, x,0);
				grad.addColorStop(0,'rgb(0,0,0)');
				grad.addColorStop(0.3,'rgb(64,64,64)');
				grad.addColorStop(0.6,'rgb(256,256,128)');
				grad.addColorStop(1,'rgb(0,0,0)');
				reflectionCtx.fillStyle = grad;
				reflectionCtx.globalCompositeOperation = "source-in";
				reflectionCtx.fillRect(0,0, this.o_width,this.o_height);

				this.ctx.save();
				this.ctx.drawImage(this.image, (this.c_width - this.width)/2, (this.c_height - this.height)/2, this.width, this.height);
				this.ctx.globalCompositeOperation = "lighter";
				this.ctx.drawImage(reflectionCanvas, (this.c_width - this.width)/2, (this.c_height - this.height)/2, this.width, this.height);
				this.ctx.restore();
			} else {
				this.ctx.drawImage(this.image, (this.c_width - this.width)/2, (this.c_height-this.height)/2, this.width, this.height);
			}
		}
	};
	return Halo;
}());

var Halos = function() {};
Halos.data = {};
Halos.add = function(halo) {
	Halos.data[halo.id] = halo;
};
Halos.remove = function(haloID) {
	delete Halos.data[haloID];
};

//星
var Blink = function(halo) {
	this.id = Blink.initID;
	Blink.initID++;

	// メンバ変数 (インスタンス変数)
	this.halo = halo;
	this.c_width = halo.c_width;
	this.c_height = halo.c_height;

	this.x = this.c_width/2;
	this.y = this.c_height/2;

	var A = 360 * Math.random();
	this.moveX = Math.cos(A * Math.PI/180 - Math.PI/2) * 3 * this.c_width/400;
	this.moveY = Math.sin(A * Math.PI/180 - Math.PI/2) * 3 * this.c_width/400;

	this.count = 0;
};
Blink.initID = 0;
Blink.prototype = {
	update: function() {
		var transformCanvas = document.createElement('canvas');
		var transformCtx = transformCanvas.getContext('2d');
		var transformCanvasWidth = 30 * this.c_width/400;
		transformCanvas.width = transformCanvasWidth;
		transformCanvas.height = transformCanvasWidth;

		this.x = this.x + this.moveX;
		this.y = this.y + this.moveY;

		var x = this.x - transformCanvasWidth/2;
		var y = this.y - transformCanvasWidth/2;
		var thickness = 1 * this.c_width/400;
		var frameLength = 26;
		var rotationSpeed = 4;

		this.count++;
		var scale = 1 - (frameLength - this.count) * (frameLength - this.count) / (frameLength * frameLength);
		var rot = this.count * rotationSpeed * Math.PI / 180;

		transformCtx.save();

		transformCtx.translate(transformCanvasWidth/2, transformCanvasWidth/2);
		transformCtx.scale(scale, scale);
		transformCtx.rotate(rot);
		transformCtx.translate(-transformCanvasWidth/2, -transformCanvasWidth/2);

		//星描画
		transformCtx.beginPath();
		transformCtx.moveTo( transformCanvasWidth/2, 0);
		transformCtx.lineTo( transformCanvasWidth/2 + thickness, transformCanvasWidth/2 - thickness);
		transformCtx.lineTo( transformCanvasWidth, transformCanvasWidth/2);
		transformCtx.lineTo( transformCanvasWidth/2 + thickness, transformCanvasWidth/2 + thickness);
		transformCtx.lineTo( transformCanvasWidth/2, transformCanvasWidth);
		transformCtx.lineTo( transformCanvasWidth/2 - thickness, transformCanvasWidth/2 + thickness);
		transformCtx.lineTo( 0, transformCanvasWidth/2);
		transformCtx.lineTo( transformCanvasWidth/2 - thickness, transformCanvasWidth/2 - thickness);
		transformCtx.closePath();
		transformCtx.fillStyle = 'white';
		transformCtx.fill();

		transformCtx.restore();

		this.halo.ctx.drawImage(transformCanvas, x, y);
		transformCanvas = null;

		if (this.count == frameLength * 2) this.halo.Blinks.remove(this.id);
	}
};

//=========================
/* 放射光アニメーション */
var halo_anim = function() {
	for (var halo in Halos.data) {
		Halos.data[halo].update();
	}
};




//=================================================================================
var windowResizeFlg = true;

window.onresize = function() {
	if (!windowResizeFlg) {
		beforeStageW = stageWidth;
		beforeStageH = stageHeight;
	}
	windowResizeFlg = true;
	stageWidth = window.innerWidth ? window.innerWidth : document.documentElement.clientWidth;
	stageHeight = window.innerHeight ? window.innerHeight : document.documentElement.clientHeight;
};

//=================================================================================
// EnterFrame
//=================================================================================
var EnterFrame = function(fps) {
	this.fps = fps;
};
EnterFrame.prototype = {
	fps: 30,
	active: false,
	_listenerList: [],
	_tid: null,

	start: function() {
		var self = this,
		_enterFrame = function() {
			for (var i=0; i<self._listenerList.length; i++) {
				self._listenerList[i]();
			}
			self._tid = setTimeout(_enterFrame, 1000 / self.fps);
		};
		this._tid = setTimeout(_enterFrame, 1000 / this.fps);
		this.active = true;
	},

	stop: function() {
		clearTimeout(this._tid);
		this.active = false;
	},

	addListener: function(listener) {
		this._listenerList.push(listener);
	},

	removeListener: function(listener) {
		for (var i=0; i<this._listenerList.length; i++) {
			if (this._listenerList[i] === listener) {
				this._listenerList.splice(i, 1);
				break;
			}
		}
	},

	removeAllListener: function() {
		this._listenerList = [];
	}
};

//=================================================================================

function isCanvasSupport() {
	return !!document.createElement('canvas').getContext;
}
if (isCanvasSupport()) {	//Canvas対応

	//炎 初期処理
	if (!(isPS4Browser || isRetroBrowser)) { window.addEventListener('DOMContentLoaded', initFire, false); }

	//放射光 初期処理
	window.addEventListener('DOMContentLoaded', initHalo, false);

	//EnterFrame開始
	enterFrame = new EnterFrame(fps);
	enterFrame.start();
}