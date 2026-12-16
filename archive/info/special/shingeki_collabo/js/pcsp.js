/*  JavaScript Document pcsp.js */

$(function(){

	//フェードイン
	$(window).on('load', function(){
		$('#campaignContents').addClass('loaded');
	});

	//SNS
	var share_txt = '『進撃の巨人』コラボ－駆逐してやる！レスタニアから･･･一匹残らず！｜ドラゴンズドグマ オンライン';
	var hash_tag ='#shingeki #DDON #PS3 #PS4';
	var lopt = {};
	lopt.title = share_txt;
	lopt.url = 'https://members.dd-on.jp/info/special/shingeki_collabo/top.html';
	$('a#js-tw').twlink({msg:share_txt + ' ' + lopt.url + ' ' + hash_tag});
	$('a#js-fb').fblink({url:lopt.url});
	$('a#js-ln').lnlink(lopt);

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
