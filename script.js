document.addEventListener('DOMContentLoaded', () => {
  const barsContainer = document.getElementById('barsContainer');
  const generateBtn = document.getElementById('generateBtn');
  const sortBtn = document.getElementById('sortBtn');
  const algorithmSelect = document.getElementById('algorithm');
  const sizeSlider = document.getElementById('arraySize');
  const speedSlider = document.getElementById('speed');

  let array = [];
  let isSorting = false;
  let customInput = document.getElementById("customArray");


  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  function generateArray(size = 50) {
    array = Array.from({ length: size }, () => Math.floor(Math.random() * 300) + 10);
    renderBars();
    const custom = customInput.value.trim();
    if (custom.length > 0) {
        const parsed = custom.split(",").map(Number).filter(n => !isNaN(n));
        if (parsed.length > 0) {
            array = parsed.map(val => ({ value: val, state: 'default' }));
        } else {
            alert("Invalid custom input. Please enter numbers separated by commas.");
            return;
        }
    } else {
        const size = parseInt(arraySizeInput.value);
        array = Array.from({ length: size }, () => ({
            value: Math.floor(Math.random() * 300 + 10),
            state: 'default'
        }));
}

  }

  function renderBars(highlight = {}) {
    barsContainer.innerHTML = '';
    const max = Math.max(...array);
    array.forEach((val, idx) => {
      const bar = document.createElement('div');
      bar.classList.add('bar');
      bar.style.height = `${(val / max) * 100}%`;
      if (highlight[idx]) bar.classList.add(highlight[idx]);
      barsContainer.appendChild(bar);
    });
  }

  async function bubbleSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        renderBars({ [j]: 'comparing', [j + 1]: 'comparing' });
        await sleep(speedSlider.value);
        if (array[j] > array[j + 1]) {
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          renderBars({ [j]: 'swapping', [j + 1]: 'swapping' });
          await sleep(speedSlider.value);
        }
      }
    }
    renderSorted();
  }

  async function selectionSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        renderBars({ [minIdx]: 'comparing', [j]: 'comparing' });
        await sleep(speedSlider.value);
        if (array[j] < array[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [array[i], array[minIdx]] = [array[minIdx], array[i]];
        renderBars({ [i]: 'swapping', [minIdx]: 'swapping' });
        await sleep(speedSlider.value);
      }
    }
    renderSorted();
  }

  async function insertionSort() {
    const n = array.length;
    for (let i = 1; i < n; i++) {
      let key = array[i];
      let j = i - 1;
      while (j >= 0 && array[j] > key) {
        renderBars({ [j]: 'swapping', [j + 1]: 'swapping' });
        await sleep(speedSlider.value);
        array[j + 1] = array[j];
        j--;
      }
      array[j + 1] = key;
    }
    renderSorted();
  }

  async function mergeSort(start = 0, end = array.length - 1) {
    if (start >= end) return;
    const mid = Math.floor((start + end) / 2);
    await mergeSort(start, mid);
    await mergeSort(mid + 1, end);
    await merge(start, mid, end);
  }

  async function merge(start, mid, end) {
    const left = array.slice(start, mid + 1);
    const right = array.slice(mid + 1, end + 1);
    let i = 0, j = 0, k = start;

    while (i < left.length && j < right.length) {
      renderBars({ [k]: 'comparing' });
      await sleep(speedSlider.value);
      if (left[i] <= right[j]) {
        array[k++] = left[i++];
      } else {
        array[k++] = right[j++];
      }
    }

    while (i < left.length) {
      array[k++] = left[i++];
    }

    while (j < right.length) {
      array[k++] = right[j++];
    }
    renderBars();
  }

  async function quickSort(low = 0, high = array.length - 1) {
    if (low < high) {
      const pi = await partition(low, high);
      await quickSort(low, pi - 1);
      await quickSort(pi + 1, high);
    }
  }

  async function partition(low, high) {
    let pivot = array[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      renderBars({ [j]: 'comparing', [high]: 'comparing' });
      await sleep(speedSlider.value);
      if (array[j] < pivot) {
        i++;
        [array[i], array[j]] = [array[j], array[i]];
        renderBars({ [i]: 'swapping', [j]: 'swapping' });
        await sleep(speedSlider.value);
      }
    }
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    return i + 1;
  }

  function renderSorted() {
    array.sort((a, b) => a - b);
    renderBars(array.reduce((acc, _, i) => ({ ...acc, [i]: 'sorted' }), {}));
  }

  async function startSort() {
    if (isSorting) return;
    isSorting = true;
    sortBtn.disabled = true;
    generateBtn.disabled = true;

    const selected = algorithmSelect.value;
    switch (selected) {
      case 'bubble': await bubbleSort(); break;
      case 'selection': await selectionSort(); break;
      case 'insertion': await insertionSort(); break;
      case 'merge': await mergeSort(); renderSorted(); break;
      case 'quick': await quickSort(); renderSorted(); break;
    }

    isSorting = false;
    sortBtn.disabled = false;
    generateBtn.disabled = false;
  }

  generateBtn.addEventListener('click', () => {
    generateArray(parseInt(sizeSlider.value));
  });

  sortBtn.addEventListener('click', startSort);

  sizeSlider.addEventListener('input', () => {
    generateArray(parseInt(sizeSlider.value));
  });

  generateArray();
});
