# korean-handbook

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Run your tests
```
npm run test
```

### Lints and fixes files
```
npm run lint
```

### Adding or editing words
Saved progress follows each word's `id` in `src/static/categories.js`. Keep the id when you edit a
word, and leave it off a new one. Then run this to add the missing ids and check the data:
```
npm run check -- --fix
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
