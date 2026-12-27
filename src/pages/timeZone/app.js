(() => {
    // 定义全球主要时区（扩展版本）
    const timeZones = [
        // 亚洲
        { region: "亚洲", name: "北京", code: "Asia/Shanghai", emoji: "🇨🇳", info: "中国标准时间 (UTC+8)", favorite: false },
        { region: "亚洲", name: "东京", code: "Asia/Tokyo", emoji: "🇯🇵", info: "日本标准时间 (UTC+9)", favorite: false },
        { region: "亚洲", name: "新加坡", code: "Asia/Singapore", emoji: "🇸🇬", info: "新加坡标准时间 (UTC+8)", favorite: false },
        { region: "亚洲", name: "香港", code: "Asia/Hong_Kong", emoji: "🇭🇰", info: "香港时间 (UTC+8)", favorite: false },
        { region: "亚洲", name: "曼谷", code: "Asia/Bangkok", emoji: "🇹🇭", info: "泰国标准时间 (UTC+7)", favorite: false },
        { region: "亚洲", name: "孟买", code: "Asia/Kolkata", emoji: "🇮🇳", info: "印度标准时间 (UTC+5:30)", favorite: false },
        { region: "亚洲", name: "迪拜", code: "Asia/Dubai", emoji: "🇦🇪", info: "海湾标准时间 (UTC+4)", favorite: false },
        { region: "亚洲", name: "首尔", code: "Asia/Seoul", emoji: "🇰🇷", info: "韩国标准时间 (UTC+9)", favorite: false },
        { region: "亚洲", name: "台北", code: "Asia/Taipei", emoji: "🇹🇼", info: "台北标准时间 (UTC+8)", favorite: false },
        { region: "亚洲", name: "吉隆坡", code: "Asia/Kuala_Lumpur", emoji: "🇲🇾", info: "马来西亚标准时间 (UTC+8)", favorite: false },
        { region: "亚洲", name: "马尼拉", code: "Asia/Manila", emoji: "🇵🇭", info: "菲律宾标准时间 (UTC+8)", favorite: false },
        { region: "亚洲", name: "雅加达", code: "Asia/Jakarta", emoji: "🇮🇩", info: "印度尼西亚西部时间 (UTC+7)", favorite: false },

        // 欧洲
        { region: "欧洲", name: "伦敦", code: "Europe/London", emoji: "🇬🇧", info: "格林威治标准时间 (UTC+0/+1)", favorite: false },
        { region: "欧洲", name: "巴黎", code: "Europe/Paris", emoji: "🇫🇷", info: "中欧时间 (UTC+1/+2)", favorite: false },
        { region: "欧洲", name: "柏林", code: "Europe/Berlin", emoji: "🇩🇪", info: "中欧时间 (UTC+1/+2)", favorite: false },
        { region: "欧洲", name: "莫斯科", code: "Europe/Moscow", emoji: "🇷🇺", info: "莫斯科标准时间 (UTC+3)", favorite: false },
        { region: "欧洲", name: "罗马", code: "Europe/Rome", emoji: "🇮🇹", info: "中欧时间 (UTC+1/+2)", favorite: false },
        { region: "欧洲", name: "马德里", code: "Europe/Madrid", emoji: "🇪🇸", info: "中欧时间 (UTC+1/+2)", favorite: false },
        { region: "欧洲", name: "阿姆斯特丹", code: "Europe/Amsterdam", emoji: "🇳🇱", info: "中欧时间 (UTC+1/+2)", favorite: false },
        { region: "欧洲", name: "苏黎世", code: "Europe/Zurich", emoji: "🇨🇭", info: "中欧时间 (UTC+1/+2)", favorite: false },
        { region: "欧洲", name: "斯德哥尔摩", code: "Europe/Stockholm", emoji: "🇸🇪", info: "中欧时间 (UTC+1/+2)", favorite: false },

        // 北美洲
        { region: "北美洲", name: "纽约", code: "America/New_York", emoji: "🇺🇸", info: "美国东部时间 (UTC-5/-4)", favorite: false },
        { region: "北美洲", name: "芝加哥", code: "America/Chicago", emoji: "🇺🇸", info: "美国中部时间 (UTC-6/-5)", favorite: false },
        { region: "北美洲", name: "丹佛", code: "America/Denver", emoji: "🇺🇸", info: "美国山地时间 (UTC-7/-6)", favorite: false },
        { region: "北美洲", name: "洛杉矶", code: "America/Los_Angeles", emoji: "🇺🇸", info: "美国太平洋时间 (UTC-8/-7)", favorite: false },
        { region: "北美洲", name: "多伦多", code: "America/Toronto", emoji: "🇨🇦", info: "加拿大东部时间 (UTC-5/-4)", favorite: false },
        { region: "北美洲", name: "温哥华", code: "America/Vancouver", emoji: "🇨🇦", info: "加拿大太平洋时间 (UTC-8/-7)", favorite: false },
        { region: "北美洲", name: "蒙特利尔", code: "America/Montreal", emoji: "🇨🇦", info: "加拿大东部时间 (UTC-5/-4)", favorite: false },
        { region: "北美洲", name: "卡尔加里", code: "America/Edmonton", emoji: "🇨🇦", info: "加拿大山地时间 (UTC-7/-6)", favorite: false },
        { region: "北美洲", name: "墨西哥城", code: "America/Mexico_City", emoji: "🇲🇽", info: "墨西哥中部时间 (UTC-6/-5)", favorite: false },

        // 大洋洲
        { region: "大洋洲", name: "悉尼", code: "Australia/Sydney", emoji: "🇦🇺", info: "澳大利亚东部时间 (UTC+10/+11)", favorite: false },
        { region: "大洋洲", name: "墨尔本", code: "Australia/Melbourne", emoji: "🇦🇺", info: "澳大利亚东部时间 (UTC+10/+11)", favorite: false },
        { region: "大洋洲", name: "珀斯", code: "Australia/Perth", emoji: "🇦🇺", info: "澳大利亚西部时间 (UTC+8)", favorite: false },
        { region: "大洋洲", name: "奥克兰", code: "Pacific/Auckland", emoji: "🇳🇿", info: "新西兰标准时间 (UTC+12/+13)", favorite: false },
        { region: "大洋洲", name: "火奴鲁鲁", code: "Pacific/Honolulu", emoji: "🇺🇸", info: "夏威夷标准时间 (UTC-10)", favorite: false },

        // 南美洲
        { region: "南美洲", name: "圣保罗", code: "America/Sao_Paulo", emoji: "🇧🇷", info: "巴西利亚时间 (UTC-3/-2)", favorite: false },
        { region: "南美洲", name: "布宜诺斯艾利斯", code: "America/Argentina/Buenos_Aires", emoji: "🇦🇷", info: "阿根廷标准时间 (UTC-3)", favorite: false },
        { region: "南美洲", name: "利马", code: "America/Lima", emoji: "🇵🇪", info: "秘鲁标准时间 (UTC-5)", favorite: false },
        { region: "南美洲", name: "圣地亚哥", code: "America/Santiago", emoji: "🇨🇱", info: "智利标准时间 (UTC-4/-3)", favorite: false },
        { region: "南美洲", name: "加拉加斯", code: "America/Caracas", emoji: "🇻🇪", info: "委内瑞拉标准时间 (UTC-4)", favorite: false },

        // 非洲
        { region: "非洲", name: "开罗", code: "Africa/Cairo", emoji: "🇪🇬", info: "东欧时间 (UTC+2)", favorite: false },
        { region: "非洲", name: "约翰内斯堡", code: "Africa/Johannesburg", emoji: "🇿🇦", info: "南非标准时间 (UTC+2)", favorite: false },
        { region: "非洲", name: "拉各斯", code: "Africa/Lagos", emoji: "🇳🇬", info: "西非时间 (UTC+1)", favorite: false },
        { region: "非洲", name: "卡萨布兰卡", code: "Africa/Casablanca", emoji: "🇲🇦", info: "摩洛哥标准时间 (UTC+0/+1)", favorite: false },
        { region: "非洲", name: "内罗毕", code: "Africa/Nairobi", emoji: "🇰🇪", info: "东非时间 (UTC+3)", favorite: false },

        // 世界协调时间
        { region: "协调时间", name: "UTC", code: "UTC", emoji: "🌐", info: "协调世界时 (UTC+0)", favorite: false },
    ];

    // 内存中存储收藏夹（localStorage的替代方案）
    const memoryStorage = {
        favoriteTimeZones: []
    };

    // 存储参考日期（用于日期对比）
    let referenceDate = null;

    // 标记表示是否正在使用自定义时间
    let customTimeActive = false;

    // 时间格式设置
    let use24HFormat = true;

    // 检查存储是否可用
    function isStorageAvailable() {
        try {
            const testKey = '__storage_test__';
            window.localStorage.setItem(testKey, testKey);
            window.localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    // 初始化页面
    function initializePage() {
        loadFavorites();
        updateLocalTime();
        populateTimezoneSelect();
        setInitialCustomTime();

        // 设置定时器每秒更新时间
        setInterval(updateLocalTime, 1000);

        // 添加转换按钮点击事件
        document.getElementById('convert-btn').addEventListener('click', convertCustomTime);

        // 添加时间格式切换事件
        document.getElementById('format-24h').addEventListener('click', function() {
            use24HFormat = true;
            this.classList.add('active');
            document.getElementById('format-12h').classList.remove('active');
            updateLocalTime();
        });

        document.getElementById('format-12h').addEventListener('click', function() {
            use24HFormat = false;
            this.classList.add('active');
            document.getElementById('format-24h').classList.remove('active');
            updateLocalTime();
        });

        // 添加"现在"按钮点击事件
        document.getElementById('now-btn').addEventListener('click', function() {
            customTimeActive = false;
            const now = new Date();
            referenceDate = new Date(now);
            referenceDate.setHours(0, 0, 0, 0);

            // 更新自定义时间输入为当前时间
            setInitialCustomTime();

            // 更新按钮状态
            const nowBtn = this;
            const originalText = nowBtn.textContent;
            nowBtn.textContent = '✓ 已更新';
            nowBtn.style.backgroundColor = '#059669';

            setTimeout(() => {
                nowBtn.textContent = originalText;
                nowBtn.style.backgroundColor = '#10b981';
            }, 1500);

            // 立即更新所有时区显示
            updateAllTimeZones(now);
        });

        // 添加搜索功能
        document.getElementById('search-input').addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const zones = document.querySelectorAll('.zone');

            zones.forEach(zone => {
                const zoneName = zone.querySelector('.zone-name').textContent.toLowerCase();
                const zoneInfo = zone.querySelector('.zone-info').textContent.toLowerCase();

                if (zoneName.includes(searchTerm) || zoneInfo.includes(searchTerm)) {
                    zone.style.display = 'grid';
                } else {
                    zone.style.display = 'none';
                }
            });

            // 隐藏没有匹配项的区域标题
            document.querySelectorAll('.region-title').forEach(title => {
                const nextElement = title.nextElementSibling;
                let hasVisibleZones = false;

                if (nextElement && nextElement.classList.contains('zones-grid')) {
                    const zonesInGrid = nextElement.querySelectorAll('.zone');
                    zonesInGrid.forEach(zone => {
                        if (zone.style.display !== 'none') {
                            hasVisibleZones = true;
                        }
                    });
                }

                title.style.display = hasVisibleZones ? 'block' : 'none';
            });
        });

        // 设置参考日期为今天
        referenceDate = new Date();
        referenceDate.setHours(0, 0, 0, 0);
    }

    // 加载收藏的时区
    function loadFavorites() {
        try {
            if (isStorageAvailable()) {
                const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
                timeZones.forEach(zone => {
                    zone.favorite = favorites.includes(zone.code);
                });
            } else {
                timeZones.forEach(zone => {
                    zone.favorite = memoryStorage.favoriteTimeZones.includes(zone.code);
                });
            }
        } catch (e) {
            console.log('Error loading favorites:', e);
        }
    }

    // 保存收藏的时区
    function saveFavorites() {
        try {
            const favorites = timeZones.filter(zone => zone.favorite).map(zone => zone.code);

            if (isStorageAvailable()) {
                localStorage.setItem('favorites', JSON.stringify(favorites));
            } else {
                memoryStorage.favoriteTimeZones = favorites;
            }
        } catch (e) {
            console.log('Error saving favorites:', e);
        }
    }

    // 更新本地时间显示
    function updateLocalTime() {
        const now = new Date();
        const localTimeElement = document.getElementById('local-time');
        const dstInfoElement = document.getElementById('dst-info');

        localTimeElement.textContent = formatDateTime(now);

        // 检测是否使用夏令时
        const isDST = isDaylightSavingTime(now);
        if (isDST) {
            dstInfoElement.textContent = "当前使用夏令时";
            dstInfoElement.style.opacity = "1";
        } else {
            dstInfoElement.style.opacity = "0";
        }

        // 检查日期是否变更，更新参考日期
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        if (!customTimeActive && (!referenceDate || today.getTime() !== referenceDate.getTime())) {
            referenceDate = today;
        }

        // 如果没有手动设置时间，也更新所有时区
        if (!customTimeActive) {
            updateAllTimeZones(now);
        }
    }

    // 检测是否使用夏令时
    function isDaylightSavingTime(date) {
        const jan = new Date(date.getFullYear(), 0, 1);
        const jul = new Date(date.getFullYear(), 6, 1);

        const janOffset = jan.getTimezoneOffset();
        const julOffset = jul.getTimezoneOffset();

        return janOffset !== julOffset && date.getTimezoneOffset() === Math.min(janOffset, julOffset);
    }

    // 使用更可靠的方法检测特定时区是否使用夏令时
    function checkDSTforTimezone(date, timezone) {
        const january = new Date(date.getFullYear(), 0, 1);
        const july = new Date(date.getFullYear(), 6, 1);

        const januaryOffset = getUTCOffsetInMinutes(january, timezone);
        const julyOffset = getUTCOffsetInMinutes(july, timezone);

        if (januaryOffset !== julyOffset) {
            const currentOffset = getUTCOffsetInMinutes(date, timezone);
            return currentOffset === Math.max(januaryOffset, julyOffset);
        }

        return false;
    }

    // 获取特定时区的UTC偏移（分钟）
    function getUTCOffsetInMinutes(date, timezone) {
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            timeZoneName: 'longOffset'
        });

        const match = formatter.format(date).match(/GMT([+-])(\d{2}):(\d{2})/);
        if (match) {
            const sign = match[1] === '+' ? 1 : -1;
            const hours = parseInt(match[2], 10);
            const minutes = parseInt(match[3], 10);
            return sign * (hours * 60 + minutes);
        }

        return 0;
    }

    // 获取时区偏移字符串（如"+08:00"）
    function getTimezoneOffsetString(timezone) {
        const date = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            timeZoneName: 'longOffset'
        });

        const match = formatter.format(date).match(/GMT([+-])(\d{2}):(\d{2})/);
        if (match) {
            return `${match[1]}${match[2]}:${match[3]}`;
        }
        return 'Z';
    }

    // 格式化日期时间
    function formatDateTime(date) {
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: !use24HFormat
        };

        return new Intl.DateTimeFormat('zh-CN', options).format(date);
    }

    // 格式化日期（不含时间）
    function formatDate(date) {
        const options = {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric'
        };

        return new Intl.DateTimeFormat('zh-CN', options).format(date);
    }

    // 填充时区选择下拉框
    function populateTimezoneSelect() {
        const select = document.getElementById('timezone-select');

        // 添加用户本地时区作为第一个选项
        const localOption = document.createElement('option');
        localOption.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
        localOption.textContent = `本地时区 (${localOption.value})`;
        select.appendChild(localOption);

        // 按区域分组时区
        const regions = [...new Set(timeZones.map(tz => tz.region))];

        regions.forEach(region => {
            const optgroup = document.createElement('optgroup');
            optgroup.label = region;

            timeZones.filter(tz => tz.region === region).forEach(zone => {
                const option = document.createElement('option');
                option.value = zone.code;
                option.textContent = `${zone.emoji} ${zone.name} (${zone.info})`;
                optgroup.appendChild(option);
            });

            select.appendChild(optgroup);
        });
    }

    // 设置初始自定义时间
    function setInitialCustomTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        const initialDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
        document.getElementById('custom-time').value = initialDateTime;
    }

    // 转换自定义时间
    function convertCustomTime() {
        const timezoneSelect = document.getElementById('timezone-select');
        const customTimeInput = document.getElementById('custom-time');

        if (!customTimeInput.value) {
            alert('请选择一个有效的日期和时间');
            return;
        }

        const selectedTimezone = timezoneSelect.value;
        const inputDateTime = customTimeInput.value;

        const [datePart, timePart] = inputDateTime.split('T');
        const isoString = `${datePart}T${timePart}:00${getTimezoneOffsetString(selectedTimezone)}`;

        const utcTime = new Date(isoString);

        referenceDate = new Date(utcTime);
        referenceDate.setHours(0, 0, 0, 0);

        customTimeActive = true;

        const convertBtn = document.getElementById('convert-btn');
        const originalText = convertBtn.textContent;
        convertBtn.textContent = '✓ 转换成功';

        setTimeout(() => {
            convertBtn.textContent = originalText;
        }, 1500);

        updateAllTimeZones(utcTime);
    }

    // 更新所有时区显示（使用双列网格布局）
    function updateAllTimeZones(baseTime) {
        const container = document.getElementById('time-zones-container');
        container.innerHTML = '';

        // 创建收藏分组（如果有收藏的时区）
        const hasFavorites = timeZones.some(zone => zone.favorite);

        if (hasFavorites) {
            const favoritesTitle = document.createElement('div');
            favoritesTitle.className = 'region-title';
            favoritesTitle.textContent = '收藏的时区';
            container.appendChild(favoritesTitle);

            const favoritesGrid = document.createElement('div');
            favoritesGrid.className = 'zones-grid';

            timeZones.filter(zone => zone.favorite).forEach((zone) => {
                createZoneElement(zone, baseTime, favoritesGrid);
            });

            container.appendChild(favoritesGrid);
        }

        // 按区域分组添加其余时区
        const regions = [...new Set(timeZones.map(tz => tz.region))];

        regions.forEach((region) => {
            const regionZones = timeZones.filter(tz => tz.region === region && !tz.favorite);

            if (regionZones.length > 0) {
                const regionTitle = document.createElement('div');
                regionTitle.className = 'region-title';
                regionTitle.textContent = region;
                container.appendChild(regionTitle);

                const regionGrid = document.createElement('div');
                regionGrid.className = 'zones-grid';

                regionZones.forEach((zone) => {
                    createZoneElement(zone, baseTime, regionGrid);
                });

                container.appendChild(regionGrid);
            }
        });
    }

    // 创建时区元素
    function createZoneElement(zone, baseTime, container) {
        const zoneElement = document.createElement('div');
        zoneElement.className = 'zone';

        const localizedTime = new Date(baseTime);
        const formatter = new Intl.DateTimeFormat('zh-CN', {
            timeZone: zone.code,
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: !use24HFormat
        });

        const formattedDateTime = formatter.format(localizedTime);
        const [formattedDate, formattedTime] = formattedDateTime.split(' ');

        const isDST = checkDSTforTimezone(baseTime, zone.code);

        const dateFormatter = new Intl.DateTimeFormat('en-CA', {
            timeZone: zone.code,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });

        const dateStr = dateFormatter.format(localizedTime);
        const zoneDateObj = new Date(dateStr);

        let dateRelation = "";
        let dateBadgeClass = "";

        const timeDiff = zoneDateObj.getTime() - referenceDate.getTime();
        const dayDiff = Math.round(timeDiff / (1000 * 60 * 60 * 24));

        if (dayDiff < 0) {
            dateRelation = "前一天";
            dateBadgeClass = "yesterday";
        } else if (dayDiff > 0) {
            dateRelation = "后一天";
            dateBadgeClass = "tomorrow";
        } else {
            dateRelation = "今天";
            dateBadgeClass = "today";
        }

        const infoContainer = document.createElement('div');
        infoContainer.className = 'zone-info-container';

        const nameElement = document.createElement('div');
        nameElement.className = 'zone-name';

        const hourFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: zone.code,
            hour: 'numeric',
            hour12: false
        });
        const hour = parseInt(hourFormatter.format(localizedTime), 10);

        const isDaytime = hour >= 6 && hour < 18;
        const dayNightIcon = document.createElement('span');
        dayNightIcon.className = 'day-night-icon';
        dayNightIcon.innerHTML = isDaytime ? '☀️' : '🌙';
        dayNightIcon.title = isDaytime ? '白天' : '夜间';
        nameElement.appendChild(dayNightIcon);

        nameElement.innerHTML += `${zone.emoji} ${zone.name}`;

        if (isDST) {
            const dstBadge = document.createElement('span');
            dstBadge.className = 'dst-badge';
            dstBadge.textContent = '夏令时';
            nameElement.appendChild(dstBadge);
        }

        const dateElement = document.createElement('div');
        dateElement.className = 'zone-date';
        dateElement.textContent = formattedDate;

        const infoElement = document.createElement('div');
        infoElement.className = 'zone-info';
        infoElement.textContent = zone.info;

        infoContainer.appendChild(nameElement);
        infoContainer.appendChild(dateElement);
        infoContainer.appendChild(infoElement);

        const timeElement = document.createElement('div');
        timeElement.className = 'zone-time';
        timeElement.textContent = formattedTime;

        const dateBadge = document.createElement('div');
        dateBadge.className = `date-badge ${dateBadgeClass}`;
        dateBadge.textContent = dateRelation;

        const favoriteBtn = document.createElement('button');
        favoriteBtn.className = 'favorite-btn';
        favoriteBtn.innerHTML = zone.favorite ? '★' : '☆';
        favoriteBtn.title = zone.favorite ? '取消收藏' : '添加到收藏';
        favoriteBtn.addEventListener('click', () => {
            zone.favorite = !zone.favorite;
            favoriteBtn.innerHTML = zone.favorite ? '★' : '☆';
            favoriteBtn.title = zone.favorite ? '取消收藏' : '添加到收藏';

            saveFavorites();
            updateAllTimeZones(baseTime);
        });

        zoneElement.appendChild(infoContainer);
        zoneElement.appendChild(timeElement);
        zoneElement.appendChild(dateBadge);
        zoneElement.appendChild(favoriteBtn);

        container.appendChild(zoneElement);
    }

    // 页面加载完成后初始化
    window.addEventListener('DOMContentLoaded', initializePage);
})();
