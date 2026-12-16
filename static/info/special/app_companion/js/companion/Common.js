// JavaScript Document
var PackageLoader, // (/info/special/js/PackageLoader.1.2.1.min.js)
		GlobalParts, // (/info/special/app_companion/js/GlobalParts.js)
		isRetroBrowser = isRetroBrowser || ((navigator.userAgent.toUpperCase().indexOf('PLAYSTATION 4') >= 0) ? 1 : 0),
		isLocal,isDebug,isStage, // (/common/js/init.js)
		trackEvent = trackEvent || function(){};

(function(companion){
	'use strict';
	//Const
	var EVT_CATE = "Dragon'ｓ Dogma Online 冒険手帳",
			SNS_TXT  = "『Dragon'ｓ Dogma Online 冒険手帳』 いつでもどこでも、手軽にスマホでドラゴンズドグマ オンラインの世界へ！",
			SNS_HASH = '#DDON #PS3 #PS4',
			SNS_URL  = '/ddon-members/info/special/app_companion/top.html',
			NAV_ACT  = 'members',
			PANKUZU  = [['/','メンバーサイト'],['',"Dragon'ｓ Dogma Online 冒険手帳"]];
	
	companion.Common = (function () {
		var _instancable = false,
				_singleton,
				LIV_VER,
				BASE_PATH = '/ddon-members/info/special/app_companion/js';
		
		function Common() {
			if (!_instancable) {
				throw '静的メンバーを参照してください。';
			}
			_instancable = false;
		}
		
		Common.init = function(liv){
			if (_singleton) {
				return;
			}
				LIV_VER = liv;
			_instancable = true;
			_singleton = new Common();
			_singleton.init();
		};
		
		Object.defineProperties(Common, {
			me: {
				get: function () {return _singleton;}
			},
			eventCategory: {
				get: function(){return EVT_CATE;}
			},
			query: {
				get: function(){return LIV_VER;}
			}
			
		});
		
		Common.prototype = {
			init: function(){
				(new PackageLoader()).requireLibs(
					[
						{src: BASE_PATH + '/GlobalParts.js?v=' + LIV_VER}
					],
					function(){
						GlobalParts.init(LIV_VER, function(){
							this.setPankuzu();
						}.bind(this));
					}.bind(this)
				);
				
				$(function(){
					this.prepareShareBtn();
					this.preparePageTopBtn();
				}.bind(this));
			},
			
			prepareShareBtn: function(){
				var tw = {msg:SNS_TXT + ' ' + SNS_URL + ' ' + SNS_HASH},
						fb = {url:SNS_URL},
						ln = {msg:SNS_TXT + ' ' + SNS_URL},
						$tw = $('a#js-tw'),
						$fb = $('a#js-fb'),
						$ln = $('a#js-ln');
				if (isLocal || isDebug || isStage) {
					$tw.click(function(){
						alert('本番環境以外ではシェアできません。\n\n' + tw.msg);
					return false;
					});
					$fb.click(function(){
						alert('本番環境以外ではシェアできません。\n\n' + fb.url);
					return false;
					});
					$('a#js-ln').click(function(){
						alert('本番環境以外ではシェアできません。\n\n' + ln.msg);
					return false;
					});
				} else {
					$tw.twlink(tw);
					$fb.fblink(fb);
					$ln.lnlink(ln); 
				}
			},
			
			preparePageTopBtn: function(){
				var $btn = $('<a href="#">ページTOP</a>'),
						$parts_ui_pageTop = $('<div class="_parts_ui_pageTop"></div>'),
						$pageTopBtn = $('<div id="pageTopBtn"></div>');
				$parts_ui_pageTop.append($btn);
				$pageTopBtn.append($parts_ui_pageTop);
				$('body').append($pageTopBtn);
				$(window).scroll(function(){
					var n = $(this).scrollTop();
					if(n > 150){
						$pageTopBtn.css('right','10px');
					} else {
						$pageTopBtn.css('right','-120px');
					}
				});
				var me = this;
				$btn.click(function(){
					return me.scrollAnimate(this);
				});
			},
			
			scrollAnimate: function(anker){
				var href= $(anker).attr("href");
				var target = $((href === "#" || href === "") ? 'html' : href);
				//
				var position = target.offset().top;
				
				var duration = Math.min(600, Math.abs($(window).scrollTop() - position) * 2);
				$('body,html').stop().animate({scrollTop:position}, duration, 'swing');
				return false;
			},
			
			setPankuzu: function(){
				GlobalParts.setGlobalActive(NAV_ACT);
				GlobalParts.setPankuzu(PANKUZU);
			}
		};
		
		
		return Common;
	}());
	
})(PackageLoader.makePkg('companion'));