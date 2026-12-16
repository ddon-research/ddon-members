/*  JavaScript Document pcsp.js */

$(function(){

	//フェードイン
	$(window).on('load', function(){
		$('#campaignContents').addClass('loaded');
	});

	//SNS
	var share_txt = '『魔界村』コラボ－百万回やられても、負けない！｜ドラゴンズドグマ オンライン';
	var hash_tag ='#魔界村 #DDON #PS3 #PS4';
	var lopt = {};
	lopt.title = share_txt;
	lopt.url = 'https://members.dd-on.jp/info/special/makaimura_collabo/top.html';
	$('a#js-tw').twlink({msg:share_txt + ' ' + lopt.url + ' ' + hash_tag});
	$('a#js-fb').fblink({url:lopt.url});
	$('a#js-ln').lnlink(lopt);

	//慣性スクロール
	var scrolly = 0;
	var speed = 500;
	$('html').mousewheel(function(event, mov) {
		if (mov > 0) scrolly =  $(window).scrollTop() - speed;
		else if (mov < 0) scrolly =  $(window).scrollTop() + speed;
		$('html,body')
			.stop()
			.animate({ scrollTop: scrolly },500,'easeOutCirc');
		return false;
	});

	//背景横スクロール
	$(window).on('load scroll resize', function() {
		scrollBG();
	});
	$('body').on('touchmove', function() {
		scrollBG();
	});
	function scrollBG() {
		$('.bgBox').each(function(){
			var body = document.body,
			    html = document.documentElement;
			var pageH = Math.max( body.scrollHeight, body.offsetHeight, html.clientHeight, html.scrollHeight, html.offsetHeight );
			var maxW = isSP ? 2000 : 3200;
			$(this).css({
			    'background-position': '0 0,' + (-100-$(window).scrollTop()/(pageH-$(window).height()) * (maxW-$(window).width())) + 'px top, 0 0'
			});
		});
	}

	//動画
	$('.youtube').each(function(index, element) {
		if(!isSP){
			var href = $(this).attr('href');
			href = href.replace('https://www.youtube.com/watch?v=','');
			$(this).attr('href' , 'https://www.youtube.com/embed/' + href + '?rel=0&showinfo=0&html5=1&autohide=1&vq=hd720');
		}
	});
	if(!isSP){
		$(".youtube").colorbox({ iframe:true,innerWidth:960,innerHeight:540,onOpen:function(){},onClosed:function(){}});
	}
});
