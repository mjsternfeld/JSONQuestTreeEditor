<script setup lang="ts">
import { ref } from 'vue'
import { Position, Handle, useVueFlow } from '@xyflow/vue'
import type { NodeProps } from '@xyflow/vue'

const props = defineProps<NodeProps>()

const { updateNodeData } = useVueFlow()

//local copies of the fields relevant to the output json, only used while editing
const description = ref<string>('')
const isRequired = ref<boolean>(false)
const isEndNode = ref<boolean>(false)

const isEditing = ref(false)

const toggleEditing = () => {
  if (!isEditing.value) {
    // Start editing, copy the current data to local fields
    description.value = (props.data.description as string) ?? ''
    isRequired.value = Boolean(props.data.isRequired)
    isEndNode.value = Boolean(props.data.isEndNode)
  }
  isEditing.value = !isEditing.value
}

const saveChanges = () => {
  updateNodeData(props.id, {
    description: description.value,
    isRequired: isRequired.value,
    isEndNode: isEndNode.value
  })
  isEditing.value = false
}

const discardChanges = () => {
  isEditing.value = false
}

</script>


<style scoped>
.vue-flow__node-default {
  cursor: pointer;
}

.editing-container {
  display: flex;
  flex-direction: column;
}

.editing-input {
  width: 100%;
  
  align-self: center;
  line-break: auto;
}

.handle-top{
  width: 10px;
  height: 10px;
  background-color: green !important;
  color: green !important;
}

.handle-left{
  width: 10px;
  height: 10px;
  background-color: yellow !important;
  color: green !important;
}

.handle-right{
  width: 10px;
  height: 10px;
  background-color: yellow !important;
  color: red !important;
}

.handle-bottom{
  width: 10px;
  height: 10px;
  background-color: red !important;
  color: red !important;
}
.description {
  white-space: pre-line;
}

.button-row{
  display:flex;
  flex-direction: row;
}
</style>

<template>
  <div class="vue-flow__node-default" @click="toggleEditing">
    <div v-if="isEditing" class="editing-container">
      <textarea class="editing-input" v-model="description" @click.stop></textarea>
      <label class="editing-input">
      <input type="checkbox" v-model="isEndNode" @click.stop/>
      Is End Node
      </label>
      <label class="editing-input">
      <input type="checkbox" v-model="isRequired" @click.stop/>
      Is Required
      </label>
      <div class="button-row">
      <button @click.stop="saveChanges">Save changes</button>
      <button @click.stop="discardChanges">Discard changes</button>
      </div>      
    </div>
    <div v-else>
      <p>ID: {{ id }}</p>
      <hr>
      <p>Description: <br> <span class="description">{{ data.description }}</span></p>
      <hr>
      <p>{{ data.isEndNode ? "Exit Node" : "Not an exit node" }}</p>
      <hr>
      <p>{{ data.isRequired ? "Required objective" : "Optional objective" }}</p>
    </div>

    <!-- only allow output edges if this isn't an exit node -->
    <Handle :id="`${id}-target-normal`" class="handle-top" type="target" :position="Position.Top" />
    <Handle v-if="!data.isEndNode" :id="`${id}-source-normal`" class="handle-bottom" type="source" :position="Position.Bottom" />
    
    <!--Handles for describing mutex relationships between quest nodes (objectives)-->
    <!--Mutex is not transitive! You have to connect ALL the nodes this node is mutually exclusive with-->
    <!--Mutex is however symmetrical. Therefore, creating a mutex edge from A to B automatically creates an additional edge from B to A-->
    <Handle class="handle-left" :id="`${id}-target-mutex`" type="target" :position="Position.Left" />
    <Handle class="handle-right" :id="`${id}-source-mutex`" type="source" :position="Position.Left" />
  </div>
</template>

