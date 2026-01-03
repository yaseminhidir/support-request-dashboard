<template>
  <v-layout class="rounded rounded-md border">
    <v-app-bar title="Support Requests Dashboard"></v-app-bar>

    <v-navigation-drawer>
      <v-list nav>
        <v-list-item title="Home" link to="/"></v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main class="d-flex align-center justify-center">
      <v-container>
        <v-sheet height="200" rounded="lg" width="100%">
          <RouterView />
        </v-sheet>
      </v-container>
    </v-main>
  </v-layout>
</template>
