/*  JavaScript Document Common.js */

/*
*
* document.ready
*
*/
$(function(){
	
	var _top;
	var _window = $(window);
	var _stage  = $('#stage')
	
	if(!isRetroBrowser){
	
		/* pjaxWrapper */
		var pjax = new pjaxWrapper({
			area : '#detailContents',
			wait : 400,
			link : 'a.pjax',
			load: {
				head: 'base, meta, link',
				css: true,
				script: true
			},
		});
		
		pjax.callback.pageInit = function( page ){
			_top = new topClass((page.indexOf('top.html')!=-1)? 1 : 0);
			if(page.indexOf('top.html')!=-1){$('#detailInr').fadeOut();}
		}
		
		pjax.callback.pageStart = function( page ){
			setUAimage();
			setPCimage();
			
			trackPageView(window.location.pathname.replace(/^\/?/, '/') + window.location.search , document.title);
			
			var timer;
			timer = setInterval(function(){
				var w = _window.width();
				var l = _stage.css('left').replace('px','');
				if(l==0 || w == -(l)){
					clearInterval(timer);
					if(page.indexOf('top.html')!=-1){
						_top.bgVideo.play();
						_top.canvas.onfocus();
					}
				}
			},100);
		}
		
		pjax.callback.pageEnd = function( endPage , nextPage ){
			if(nextPage.indexOf('top.html')!=-1){
				$('#detailInr').fadeOut(400,function(){
					$('body').removeClass('detail');
					$('body').addClass('top');
				});
			}else{
				$('body').removeClass('top');
				$('body').addClass('detail');
				
				$('#detailInr').fadeOut();
				
				
			}
		}
		
		//ロード開始
		$('#loading').show();
		$('#loading').height($(window).height());
		pjax.init();
		
	}
	else{
		
		$('#top').css('height','980px');
		
		$('#detailContents').css('min-height','980px');
		$('#detail .menu').css('left','0');
		
		setUAimage();
		setPCimage();
		
		if(location.href.indexOf('top.html')==-1){		
			$.ajax({
				type: 'GET',
				url: '/component/base/footerContents.html',
				dataType: 'html',
				success: function(data){
					var footContents = String(data).split('<!--###loadContents###-->');
					$('#footerContents').html(footContents[1]);
					/**$('#footerContents').css({'position':'relative','z-index':'15'});/**/
				}
			});
		}
	}
	
});






$.fn.newAnimation = function(){
	var _this   = $(this);
	var _array  = _this.html().split("");
	var _html   = '';
	var _timer;
	
	for(var i in _array){
		_html += '<span class="s_'+i+'">' + _array[i] + '</span>';
	}
	_this.html(_html);
	_tick = function(){
		
		$('.s_0').stop(true).animate({'top':'-8px'},200,function(){
			$(this).animate({'top':'0px'},300);
		});
		
		$('.s_1').stop(true).delay(200).animate({'top':'-8px'},200,function(){
			$(this).animate({'top':'0px'},300);
		});
		
		$('.s_2').stop(true).delay(400).animate({'top':'-8px'},200,function(){
			$(this).animate({'top':'0px'},300);
		});
		
		$('.s_3').stop(true).delay(600).animate({'top':'-8px'},200,function(){
			$(this).animate({'top':'0px'},300);
		});
		
	}
	_timer  = setInterval(_tick , 2000);
}


/*
*
* topClass
*
*/
var topClass = (function(flg){
	"use strict";
	
	var topClass = function(flg){
		var that = this;
		that.bgVideo;
		that.pager;
		that.canvas;
		that.autoFlg = flg;
		
		$.ajax({
			type: 'GET',
			url: '/component/base/footerContents.html',
			dataType: 'html',
			success: function(data){
				var footContents = String(data).split('<!--###loadContents###-->');
				$('#footerContents').html(footContents[1]);
			}
		});
		
		if(flg){
			that.init();
		}
		else{
			$.ajax({
				type: 'GET',
				url: '/info/special/season2_0/top.html',
				dataType: 'html',
				success: function(data){
					var contents = String(data).split('<!--###topContents###-->')[1];
					$('#top').append(contents);
					that.init();
				}
			});
		}
		
	}
	
	var myCls = topClass.prototype;
	
	myCls.init = function(){
		var that = this;
		var queue = new createjs.LoadQueue(false);
		var manifest = [
			{"src":"/info/special/season2_0/img/top/flame001.png","id":"flame001"},
			{"src":"/info/special/season2_0/img/top/flame002.png","id":"flame002"},
			{"src":"/info/special/season2_0/img/top/flame003.png","id":"flame003"},
			{"src":"/info/special/season2_0/img/top/flame004.png","id":"flame004"},
			{"src":"/info/special/season2_0/img/top/mv_pc.jpg","id":"mv"},
			{"src":"/info/special/season2_0/img/top/video_thumb.png","id":"video"},
			{"src":"/info/special/season2_0/img/top/catch_pc.png","id":"catch"},
			{"src":"/info/special/season2_0/img/top/credit_pc.png","id":"credit"},
			{"src":"/info/special/season2_0/img/top/pkg_pc.png","id":"pkg"},
			{"src":"/info/special/season2_0/img/top/season2_logo_pc.png","id":"logo"},
			{"src":"/info/special/season2_0/img/top/season2_read_pc.png","id":"read"},
			{"src":"/info/special/season2_0/img/top/canvas_erosion001.png","id":"canvas_erosion001"},
			{"src":"/info/special/season2_0/img/top/canvas_erosion002.png","id":"canvas_erosion002"},
		];
		
		queue.addEventListener("complete",handleComplete);
		queue.loadManifest(manifest,true);
		function handleComplete(event){
			that.setting();
		}
	}
	
	
	myCls.setting = function(){
		var that = this;
		that.bgVideo = new bgVideo('iX14H6Acohs','bgVideo',that.autoFlg);//sek-aiK9BdA
		that.canvas  = new myCanvas(that.autoFlg);
		that.pager   = new infoPager(0);
		
		setUAimage();
		setPCimage();
		
		window.addEventListener('blur',function(event){
			that.bgVideo.onblur();
			that.pager.onblur();
			that.canvas.onblur();
		});
		
		window.addEventListener('focus',function(event){
			that.bgVideo.onfocus();
			that.pager.onfocus();
			that.canvas.onfocus();
		});
		
		window.addEventListener('resize',function(event){
			that.bgVideo.resize();
			$('#top , #loading').height($(window).height());
		});
		
		that.bgVideo.resize();
		$('#top').height($(window).height());
		
		/* SNSの設定 */
		$('a#js-tw').twlink({msg:share_txt + ' ' + lopt.url + ' ' + hash_tag});
		$('a#js-fb').fblink({url:lopt.url});
		$('a#js-ln').lnlink(lopt);
		
		/* マウスオーバーの画像切り替え */
		$('.ov').hover(
			function(){
				var dataSrc = this.src;
				var reg = /(.*)(?:\.([^.]+$))/;
				var name = dataSrc.match(reg)[1];
				var extension = dataSrc.match(reg)[2];
				this.src = name+"_ov."+extension;
			},
			function(){
				this.src = this.src.replace('_ov.','.');
			}
		);
		
		/* NEW!のアニメーション */
		$('#top .n').newAnimation();
		$('#detail .n').newAnimation();
		
		$('.youtube').each(function(index, element) {
			var href = $(this).attr('href');
			href = href.replace('https://www.youtube.com/watch?v=','');
			$(this).attr('href' , 'https://www.youtube.com/embed/' + href + '?rel=0&showinfo=0&html5=1&autohide=1&vq=hd720');
		});
		
		$(".youtube").colorbox({
			iframe:true,
			innerWidth:853,
			innerHeight:480,
			onOpen:function(){
				that.bgVideo.pause();
			},
			onClosed:function(){
				that.bgVideo.play();
				that.bgVideo.onfocus();
			}
		});
		
		
		$(".campaignArea a").addClass('on');
		$(".campaignArea a").bind('webkitAnimationEnd', function(){
			var target = $(this);
			target.removeClass('on');
			setTimeout(function(){target.addClass('on');},3000);
		});
		
		$('.campaignArea a').click(function(){
			trackEvent(event_cate, "クリック(PC)" ,"トップ：キャンペーンバナー(" + this.title + ")" );
		});
		
		$('#topContents .infomation .box1 a').click(function(){
			trackEvent(event_cate, "クリック(PC)" ,"トップ：インフォメーションリスト(" + this.title + ")" );
		});
		
		var boxNextN=0;
		$('#topContents .infomation .boxNext').click(function(){
			if(!boxNextN){
				boxNextN=1;
				trackEvent(event_cate, "クリック(PC)" ,"トップ：インフォメーションリスト(次回予告)" );
			}
		});
		
		var logoN=0;
		$('#topContents .leftClm .logo').click(function(){
			if(!logoN){
				logoN=1;
				trackEvent(event_cate, "クリック(PC)" ,"トップ：シーズン2 ロゴ" );
			}
		});
		
		$('#topNavigation .link a').click(function(){trackEvent(event_cate, "クリック(PC)" ,"トップ：リンク(" + this.title + ")" );});
		$('#topNavigation #js-fb').click(function(){trackEvent(event_cate, "クリック(PC)" ,"トップ：シェア(Facebook)" );});
		$('#topNavigation #js-tw').click(function(){trackEvent(event_cate, "クリック(PC)" ,"トップ：シェア(Twitter)" );});
		$('#topNavigation #js-ln').click(function(){trackEvent(event_cate, "クリック(PC)" ,"トップ：シェア(LINE)" );});
		$('#topContents .leftClm .video').click(function(){trackEvent(event_cate, "クリック(PC)" ,"トップ：動画ボタン");});
		$('#topContents .leftClm .pkg').click(function(){trackEvent(event_cate, "クリック(PC)" ,"トップ：シーズン２ リミテッドエディション");});
		$('#detailInr .menu .logo a').click(function(){trackEvent(event_cate, "クリック(PC)" , document.title.split(' | ')[0] + "：ロゴ");});
		$('#detailInr .pkg a').click(function(){trackEvent(event_cate, "クリック(PC)" , document.title.split(' | ')[0] + "：シーズン２ リミテッドエディション");});
		$('#detailInr .menu .list a').click(function(){trackEvent(event_cate, "クリック(PC)" , document.title.split(' | ')[0] + "：メニュー(" + $(this).html() + ')');});
		$('#detailInr .menu .menuCampaign a').click(function(){trackEvent(event_cate, "クリック(PC)" , document.title.split(' | ')[0] + "：メニュー(キャンペーンバナー)");});
		
		
	}
	return topClass;
})();









var myCanvas = (function(flag){
	"use strict";
	
	var myCanvas = function(flag){
		this.stage;
		this.erosion;
		this.erosionList={};
		this.stageWidth = 200;
		this.stageHeight = 860;
		this.time=0;
		this.count=0;
		this.createFlag=true;
		this.tickFlag = flag;
		this.init();
	}
	var myCls = myCanvas.prototype;
	
	/* init */
	myCls.init = function(){
		var that=this;
		var canvasElement = document.getElementById("myCanvas");
		that.stage = new createjs.Stage(canvasElement);
		that.setElement();
		
	}
	
	myCls.setElement=function(){
		var that=this;
		
		//FPS60に設定してアニメーション開始
		createjs.Ticker.timingMode = createjs.Ticker.RAF;
		createjs.Ticker.setFPS(60);
		createjs.Ticker.addEventListener("tick", tickHandler);
		
		function tickHandler(){
			if(that.tickFlag){
				that.enterFlameAnimation();
			}
		}
		
		var list = that.imageList;
		/* animeContainer */
		that.stage.addChild(that.animeContainer);
		
	}
	
	/* enterFlameAnimation */
	myCls.enterFlameAnimation = function(eventObject){
		var that=this;
		
		if(that.count < 35){
			that.createParticle();
		}else{
			if(that.time % 10 == 0){
				that.createParticle();
			}
		}
		
		if(that.createFlag){
			for(var i in that.erosionList){
				that.erosionList[i].accelerateTo();
			}
			that.stage.update();
		}
		that.time++;
	}
	
	/* createParticle */
	myCls.createParticle = function(){
		var that=this;
		if(that.createFlag){
			var _erosion;
			
			if(Math.floor(Math.random()*2)){_erosion = new myErosion002(Math.floor(Math.random () * that.stageWidth)+300 , Math.floor(Math.random () * that.stageHeight)-160, that , 'id' + that.count);}
			else{_erosion = new myErosion001(Math.floor(Math.random () * that.stageWidth)+300 , Math.floor(Math.random () * that.stageHeight) - 100, that , 'id' + that.count);}
			
			that.erosionList['id' + that.count] = _erosion;
			that.stage.addChild(_erosion);
			that.count++;
		}
	}
	
	myCls.onblur = function(){
		this.tickFlag = false;
	}
	
	myCls.onfocus  = function(){
		this.tickFlag = true;
	}
	
	return myCanvas;
})();

var myErosion001 = (function(x, y, scope , id){
	"use strict";
	var myErosion = function(x, y, scope , id){
		this.scope     = scope;
		this.name      = scope.count;
		this.f         = Math.floor(Math.random()*2);
		this.r         = 0;
		this.x         = x;
		this.y         = y;
		this.count     = 0;
		this.alpha     = 0;
		this.limit     = Math.floor(Math.random()*400) + 300;
		this.speed     = 0.1;
		this.endFlag   = false;
		this.init();
	}
	
	myErosion.prototype = new createjs.Bitmap('/info/special/season2_0/img/top/canvas_erosion001.png');
	var myCls = myErosion.prototype;
	
	myCls.init = function () {
		var that=this;
		var width  = that.image.width;
		var height = that.image.height;
		that.scaleX = this.scaleY = Math.floor(Math.random()*7 + 3)*0.1;
		that.regX  = width/2;
		that.regY  = height/2;
	};
	myCls.accelerateTo = function () {
		var that = this;
		that.y += - (this.speed);
		if(this.f){this.x +=  Math.floor(Math.random () * 10) * 0.02;	}
		else{this.x += - ( Math.floor(Math.random () * 10) * 0.02);}
		this.set({rotation:that.r});
		this.r += 0.2;
		if(that.alpha < 0.7 && !that.endFlag){that.alpha += 0.01;}
		
		this.count++;
		if(that.count > that.limit){
			that.endFlag = true;
			that.alpha -= 0.01;
			if(that.alpha < 0){
				this.scope.stage.removeChild(this);
				delete  this.scope.erosionList[this.id];
			}
		}else{
			
			
			
		}
	}
	return myErosion;
})();


var myErosion002 = (function(x, y, scope , id){
	"use strict";
	var myErosion = function(x, y, scope , id){
		this.scope     = scope;
		this.name      = scope.count;
		this.f         = Math.floor(Math.random()*2);
		this.r         = 0;
		this.x         = x;
		this.y         = y;
		this.count     = 0;
		this.alpha     = 0;
		this.limit     = Math.floor(Math.random()*500);
		this.speed     = 0.1;
		this.endFlag   = false;
		this.init();
	}
	
	myErosion.prototype = new createjs.Bitmap('/info/special/season2_0/img/top/canvas_erosion002.png');
	var myCls = myErosion.prototype;
	
	myCls.init = function () {
		var that=this;
		var width  = that.image.width;
		var height = that.image.height;
		that.scaleX = this.scaleY = Math.floor(Math.random()*10);
		that.regX  = width/2;
		that.regY  = height/2;
	};
	myCls.accelerateTo = function () {
		var that = this;
		that.y += - (this.speed);
		if(this.f){this.x +=  Math.floor(Math.random () * 10) * 0.02;	}
		else{this.x += - ( Math.floor(Math.random () * 10) * 0.02);}
		this.set({rotation:that.r});
		this.r += 0.1;
		if(that.alpha < 0.8 && !that.endFlag){that.alpha += 0.01;}
		this.count++;
		if(that.count > that.limit){
			that.endFlag = true;
			that.alpha -= 0.01;
			if(that.alpha < 0){
				this.scope.stage.removeChild(this);
				delete  this.scope.erosionList[this.id];
			}
		}
	}
	return myErosion;
})();




/*
*
* infoPager
*
*/
var infoPager = (function(n){
	"use strict";
	
	var infoPager = function(n){
		if(!n){n=0;}
		this.count     = n;
		this.secList   = 2;
		this.navList;
		this.maxLength = 1;
		this.focusFlag = true;
		this.wheelFlag = true;
		this.init();
	}
	
	var myCls = infoPager.prototype;
	
	myCls.init = function(){
		var that = this;
		
		if(this.maxLength){
			/* マウスホイールのイベント登録 */
			$('#top').mousewheel(function(eo, delta, deltaX, deltaY){
				var b = $(window).height() - 960;
				if(delta < 0){
					if(b < 0){
						var y = $('#top').scrollTop();
						if(y + b >=0){that.pagingHandler('↓');}
					}
					else{that.pagingHandler('↓');}
				}
				else if(delta > 0){
					if(b < 0){
						var y = $('#top').scrollTop();
						if(y <=0){that.pagingHandler('↑');}
					}
					else{that.pagingHandler('↑');}
				}
			});
			
			/* 初期表示 */
			var elm ='<ul>'
			for(var i=0; i<that.secList; i++){
				if(i == that.count){elm += '<li class="active">' + i;}
				else{elm += '<li>' + i ;}
				elm += '</li>';
			}
			elm += '</ul>'
										
			$('#secNavi').append(elm);
			that.navList = $('#secNavi li');
			that.navList.click(function(){
				var val = $(this).html();
				if(that.count != val){
					if(that.count - val < 0){that.pagingHandler('↓', val - that.count);}
					else{that.pagingHandler('↑', that.count - val);}
				}
			});
			
			$('#moreBtn').click(function(){
				that.pagingHandler('↓', 1);
			});
		}
	}
	
	myCls.pagingHandler = function(val , n){
		var that = this;
		if(!n){n=1;}
		if(that.focusFlag && that.wheelFlag){
			switch(val){
				case '↓':
				
					if(that.count < that.maxLength){
						that.wheelFlag = false;
						$(that.navList[that.count]).removeClass('active');
						that.count += n;
						$('.sec').css('bottom','200px');
						$(that.navList[that.count]).addClass('active');
						
						$('#backBtn').hide();
						$('#backNumber').fadeIn(500,function(){
							that.wheelFlag=true;
						});
						
					}	
					break;
					
				case '↑':
				
					if(that.count > 0){
						that.wheelFlag = false;
						$(that.navList[that.count]).removeClass('active');
						that.count += -n;
						$('.sec').css('bottom','0px');
						$(that.navList[that.count]).addClass('active');
						
						$('#backNumber').fadeOut(500,function(){
							$('#backBtn').show();
							that.wheelFlag=true;
						});
					}
					break;
			}	
		}
	}
	
	myCls.onblur = function(){this.focusFlag=false;}
	myCls.onfocus = function(){this.focusFlag=true;}

	return infoPager;
})();

/*
*
* bgVideo
*
*/
var bgVideo = (function(vId , stageId , autoFlag){
	"use strict";
	
	var bgVideo = function(vId , stageId , autoFlag){
		this.vId      = vId;
		this.quality  = 'hd1080';
		this.stageId  = stageId;
		this.autoFlag = autoFlag;
		this.alertWindow;
		this.alertBox;
		this.player;
		this.init();
	}
	
	var myCls = bgVideo.prototype;
	
	myCls.init = function(){
		var that = this;
		
		var tag = document.createElement('script');
		tag.src = "//www.youtube.com/iframe_api";
		this.npath='';
		var firstScriptTag = document.getElementsByTagName('script')[0];
		try{firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);}
		catch(e){}
		
		$('#top').append('<div id="alert"><div class="alerBox"><p>ウインドウをアクティブにすると再開します。</p></div><div class="bg"></div></div>');
		
		that.alertWindow = $('#alert');
		that.alertBox = $('#alert .alerBox');
		that.alertWindow.click(function(){
			that.onfocus();
		});
		
		window.onYouTubeIframeAPIReady=function(){
			that.player = new YT.Player(that.stageId , {
				height: '960',width: '1700',videoId: that.vId,
				playerVars: {'controls':0,'rel':0,'showinfo':0,'enablejsapi':1,'autoplay': that.autoFlag,'wmode':'transparent','iv_load_policy ':3},
				events: {'onReady': myCls.onPlayerReady,'onStateChange':myCls.onPlayerStateChange}
			});
		}
	}
	myCls.resize = function(){
		var h = $(window).height();
		this.alertBox.css('margin-top',(h/2) - 30 + 'px');
	}
	myCls.onblur = function(){
		this.alertWindow.show();
		this.player.pauseVideo();
	}
	myCls.onfocus = function(){
		this.alertWindow.hide();
		if(this.autoFlag){
			this.player.playVideo();
		}
	}
	myCls.pause = function(){
		if(this.player){
			try{
				this.player.pauseVideo();
				this.autoFlag = false;
			}catch(e){};
		}
	}
	
	myCls.play = function(){
		if(this.player){
			try{
				this.player.playVideo();
				this.autoFlag = true;
			}
			catch(e){};
		}
	}	
	myCls.onPlayerStateChange = function(state){}
	myCls.onPlayerReady = function(state){
		state.target.setPlaybackQuality('hd1080');
		$('#loading').fadeOut(500 , function(){
			$('.mainClm .infomation').delay(700).fadeIn(1200 , function(){
				$('.mainClm .catch').fadeIn(2000);
			});
		});
		$('.mainClm .infomation , .mainClm .catch').hide();
		$('#mv').delay('2000').fadeOut(1000);
	}
	myCls.onPlayerStateChange = function(state){
		if(!state.data){}
		switch(state.data){
			/* 終了 */
			case 0 : 
				state.target.playVideo();
				break;
			/* 再生中 */
			case 1 :
				break;
			/* 一時停止 */
			case 2 :
				break;
		}
	}

	return bgVideo;
})();






