/****************************************************************************/
var Confetti = (function (value) {

	var cj = createjs,
		wWidth = window.innerWidth,
		wHeight = window.innerHeight;

	function Confetti(value) {
		this.stage = new cj.Stage(value.id);
		this.target = document.getElementById(value.id);
		this.paperArray = [];
		this.paperLength = 0;
		this.len = value.popLength;
		this.time = value.popTime;
		this.maxLength = value.stageMaxLength;
		this.wActive = true;

		this.init();
	}

	Confetti.prototype = {

		init: function () {

			// ウィンドウリサイズ時
			this.wResize();
			var throttle = false;
			$(window).on('resize', function () {
				if (throttle !== false) {
					clearTimeout(throttle);
				}
				throttle = setTimeout(function () {
					wWidth = window.innerWidth;
					wHeight = window.innerHeight;
					this.wResize();
				}.bind(this), 200);
			}.bind(this));

			// ウィンドウがアクティブ時のみ実行
			window.addEventListener('blur', function () {
				this.wActive = false;
			}.bind(this));

			window.addEventListener('focus', function () {
				this.wActive = true;
			}.bind(this));

			// stage上の紙吹雪がstageMaxLengthを超えたらストップ
			setInterval(function () {
				if (this.wActive) {
					if (this.paperLength <= this.maxLength) {
						this.createPaper(this.len);
					}
				}
			}.bind(this), this.time);

			// 60fpsでアニメーション実行
			cj.Ticker.setFPS(60);
			cj.Ticker.addEventListener('tick', function () {
				if (this.wActive) {
					this.move();
					this.stage.update();
				}
			}.bind(this));
		},
		wResize: function () {
			this.target.width = wWidth;
			this.target.height = wHeight;
		},
		random: function (min, max) {
			if (max) {
				return Math.floor(Math.random() * (max - min)) + min;
			} else {
				return Math.floor(Math.random() * min);
			}
		},
		createPaper: function (len) {
			for (var i = 0; i < len; i++) {
				var select = this.random(10),
					paper = new cj.Bitmap('./assets/img/paper/' + select + '.png');

				paper.xAngle = 0;
				paper.xLorR = this.random(2);
				paper.xRange = (this.random(2, 14) / 10);
				paper.xSpeed = (this.random(2) / 100);
				paper.ySpeed = (this.random(60, 150) / 100);
				paper.deadSpeed = 0.08;
				paper.scaleXY = 0.8;
				paper.scaleX = paper.scaleXY;
				paper.scaleY = paper.scaleXY;
				paper.scaleSpeed = (this.random(1, 3) / 10);
				paper.regX = 3;
				paper.regY = 3;
				paper.rotationValue = this.random(1, 3);
				paper.x = this.random(wWidth);
				paper.y = - (this.random(10, 50));
				paper.life = 100;

				this.stage.addChild(paper);
				this.paperArray.push(paper);
			}
		},
		move: function () {
			this.paperLength = this.paperArray.length;

			for (var i = 0; i < this.paperLength; i++) {
				var self = this.paperArray[i];

				// ランダム分け
				if (self) {
					if (self.xLorR > 0) {
						self.x += Math.cos(self.xAngle) * self.xRange;
						self.xAngle += self.xSpeed;
						self.rotation += self.rotationValue;
					} else {
						self.x -= Math.cos(self.xAngle) * self.xRange;
						self.xAngle += self.xSpeed;
						self.rotation -= self.rotationValue;
					}

					// life減少分岐
					self.y += self.ySpeed;
					if (self.ySpeed > 0.9) {
						self.life -= self.deadSpeed;
					} else {
						self.life -= (self.deadSpeed / 2);
					}

					// scaleX反転
					self.scaleX += self.scaleSpeed;
					if (self.scaleX > self.scaleXY) {
						self.scaleSpeed *= -1;
					} else if (self.scaleX < - self.scaleXY) {
						self.scaleSpeed *= -1;
					}

					// lifeが0になったら除去
					if (self.life <= 0) {
						this.stage.removeChild(self);
						this.paperArray.splice(i, 1);
					}
				}
			}
		}
	};

	return Confetti;
})();

if (isSP) {
	var start = new Confetti({
		id: 'confetti',
		popLength: 1,
		popTime: 500,
		stageMaxLength: 100
	});
} else if (!isNF) {
	var start = new Confetti({
		id: 'confetti',
		popLength: 2,
		popTime: 500,
		stageMaxLength: 150
	});
}

/****************************************************************************/

// 次回更新 モゴック
(function () {
	var $target = $('.next-img a'),
		cnt = 0,
		imgRandom = Math.floor(Math.random() * 3) + 2,
		imgSrc = 'assets/img/next-0' + imgRandom + '.png',
		flag = true;

	$('.next-02').css({
		'background-image': 'url(' + imgSrc + ')'
	});

	$target.on('click', function (e) {
		e.preventDefault();

		if (flag) {
			$target.addClass('shake');
			cnt += 1;
			flag = false;

			setTimeout(function () {
				$target.removeClass('shake');
				flag = true;
			}, 400);

			if (cnt >= 5) {
				$target.addClass('fall');
				$('.next').addClass('fall');
			}
		}
	});
}());

// マンドラゴラ
(function () {
	var $target = $('.chara-mandragora'),
		rotateDeg = 1,
		count = 0,
		flag = true;

	$target.on('click', function () {
		if (flag) {
			$(this).css({
				'transform': 'rotate(' + rotateDeg + 'deg)'
			});
			rotateDeg += 1;
			count += 1;

			if (count >= 5) {
				$target.addClass('trans');
				flag = false;
			}
		}
	});
}());

/****************************************************************************/

// nfリンク切り分け
(function () {
	if (!isNF) {
		var $target = $('#special');
		$target.attr({
			href: 'https://cp.dd-on.jp/vote2017/',
			target: '_blank'
		});
	}
}());

/****************************************************************************/