(function () {
    'use strict';

    function humanSize(bytes) {
        if (bytes >= 1048576) {
            return (Math.round((bytes / 1048576) * 10) / 10) + ' MB';
        }

        if (bytes >= 1024) {
            return Math.round(bytes / 1024) + ' KB';
        }

        return bytes + ' B';
    }

    function isImage(file) {
        return ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].indexOf(file.type) !== -1;
    }

    function filesToDataTransfer(files) {
        var data = new DataTransfer();

        Array.prototype.slice.call(files).forEach(function (file) {
            data.items.add(file);
        });

        return data;
    }

    function dropzoneHint(input) {
        if (input.accept) {
            return input.accept.split(',').map(function (part) {
                return part.trim();
            }).filter(Boolean).slice(0, 6).join(', ');
        }

        return input.multiple ? labels.multiple : labels.any;
    }

    var isRu = (document.documentElement.lang || '').toLowerCase().indexOf('ru') === 0;
    var labels = isRu ? {
        drop: 'Перетащите файл сюда',
        dropMultiple: 'Перетащите файлы сюда',
        choose: 'или нажмите, чтобы выбрать',
        multiple: 'Можно выбрать несколько файлов',
        any: 'Любой формат',
        remove: 'Удалить',
        files: 'файл(ов)',
        add: 'Добавить ещё файлы',
    } : {
        drop: 'Drop a file here',
        dropMultiple: 'Drop files here',
        choose: 'or click to choose',
        multiple: 'You can choose several files',
        any: 'Any file type',
        remove: 'Remove',
        files: 'file(s)',
        add: 'Add more files',
    };

    function initInput(input) {
        if (input.dataset.upEnhanced || input.disabled) {
            return;
        }

        if (input.closest('[data-sp-uploader], [data-bt-uploader], .skinsystem-dropzone, [data-skin-dropzone]')) {
            return;
        }

        input.dataset.upEnhanced = '1';

        if (! input.id) {
            input.id = 'upInput' + Math.random().toString(36).slice(2, 9);
        }

        var anchor = input.closest('.input-group') || input;
        var parent = anchor.parentNode;

        if (! parent) {
            return;
        }

        var dropzone = document.createElement('label');
        dropzone.className = 'up-dropzone';
        dropzone.htmlFor = input.id;
        dropzone.setAttribute('tabindex', '0');
        dropzone.setAttribute('role', 'button');
        dropzone.innerHTML =
            '<span class="up-dropzone-icon" aria-hidden="true"><i class="bi bi-cloud-arrow-up"></i></span>' +
            '<strong>' + (input.multiple ? labels.dropMultiple : labels.drop) + '</strong>' +
            '<span>' + labels.choose + '</span>' +
            '<small></small>';

        dropzone.querySelector('small').textContent = dropzoneHint(input);

        var list = document.createElement('ul');
        list.className = 'up-file-list';
        list.setAttribute('aria-live', 'polite');

        parent.insertBefore(dropzone, anchor);
        parent.insertBefore(list, anchor.nextSibling);

        input.classList.add('up-input');

        var wrapper = document.createElement('div');
        wrapper.className = 'up-summary';
        wrapper.hidden = true;
        list.parentNode.insertBefore(wrapper, list.nextSibling);

        function render() {
            list.innerHTML = '';
            var files = Array.prototype.slice.call(input.files || []);

            files.forEach(function (file, index) {
                var item = document.createElement('li');
                item.className = 'up-file-item';

                var preview = document.createElement('span');
                preview.className = 'up-file-preview';

                if (isImage(file)) {
                    var image = document.createElement('img');
                    image.alt = '';
                    image.src = URL.createObjectURL(file);
                    image.addEventListener('load', function () {
                        URL.revokeObjectURL(image.src);
                    }, { once: true });
                    preview.appendChild(image);
                } else {
                    var icon = document.createElement('i');
                    icon.className = 'bi bi-file-earmark';
                    icon.setAttribute('aria-hidden', 'true');
                    preview.appendChild(icon);
                }

                var info = document.createElement('span');
                info.className = 'up-file-info';

                var name = document.createElement('strong');
                name.textContent = file.name;

                var meta = document.createElement('small');
                meta.textContent = humanSize(file.size);

                info.appendChild(name);
                info.appendChild(meta);

                var remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'up-file-remove';
                remove.title = labels.remove;
                remove.setAttribute('aria-label', labels.remove);
                remove.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
                remove.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();

                    var remaining = files.filter(function (current, currentIndex) {
                        return currentIndex !== index;
                    });

                    input.files = filesToDataTransfer(remaining).files;
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                    render();
                });

                item.appendChild(preview);
                item.appendChild(info);
                item.appendChild(remove);
                list.appendChild(item);
            });

            if (files.length === 0) {
                wrapper.hidden = true;
                wrapper.textContent = '';
                dropzone.querySelector('strong').textContent = input.multiple ? labels.dropMultiple : labels.drop;
                return;
            }

            wrapper.hidden = false;
            wrapper.textContent = files.length + ' ' + labels.files + ' · ' + humanSize(
                files.reduce(function (sum, file) { return sum + file.size; }, 0)
            );
            dropzone.querySelector('strong').textContent = input.multiple
                ? labels.add
                : files[0].name;
        }

        input.addEventListener('change', render);

        ['dragenter', 'dragover'].forEach(function (eventName) {
            dropzone.addEventListener(eventName, function (event) {
                event.preventDefault();
                dropzone.classList.add('is-dragging');
            });
        });

        ['dragleave', 'drop'].forEach(function (eventName) {
            dropzone.addEventListener(eventName, function (event) {
                event.preventDefault();
                dropzone.classList.remove('is-dragging');
            });
        });

        dropzone.addEventListener('drop', function (event) {
            if (! event.dataTransfer || ! event.dataTransfer.files.length) {
                return;
            }

            var dropped = Array.prototype.slice.call(event.dataTransfer.files);

            if (! input.multiple) {
                dropped = dropped.slice(0, 1);
                input.files = filesToDataTransfer(dropped).files;
            } else {
                var existing = Array.prototype.slice.call(input.files || []);
                input.files = filesToDataTransfer(existing.concat(dropped)).files;
            }

            input.dispatchEvent(new Event('change', { bubbles: true }));
            render();
        });

        dropzone.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                input.click();
            }
        });

        render();
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('input[type="file"]').forEach(initInput);
    });
})();
