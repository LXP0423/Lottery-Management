<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { jsonClone } from '@sa/utils';
import {
  fetchCreateArticle,
  fetchUpdateArticle,
  type ArticleDTO
} from '@/service/api/business';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';

defineOptions({
  name: 'NewsOperateDrawer'
});

interface Props {
  /** the type of operation */
  operateType: NaiveUI.TableOperateType;
  /** the edit row data */
  rowData?: ArticleDTO | null;
}

const props = defineProps<Props>();

interface Emits {
  (e: 'submitted'): void;
}

const emit = defineEmits<Emits>();

const visible = defineModel<boolean>('visible', {
  default: false
});

const { formRef, validate, restoreValidation } = useNaiveForm();
const { defaultRequiredRule } = useFormRules();

const title = computed(() => {
  const titles: Record<NaiveUI.TableOperateType, string> = {
    add: '新增文章',
    edit: '编辑文章'
  };
  return titles[props.operateType];
});

// 文章类型下拉选项
const articleTypeOptions = [
  { label: '资讯', value: 1 },
  { label: '公告', value: 2 },
  { label: '帮助', value: 3 }
];

type Model = {
  title: string;
  subTitle: string;
  content: string;
  summary: string;
  coverImage: string;
  articleType: number;
  category: string;
  tags: string;
  author: string;
  source: string;
  isActive: boolean;
  isHot: boolean;
  isTop: boolean;
  sortOrder: number;
};

const model = ref(createDefaultModel());

function createDefaultModel(): Model {
  return {
    title: '',
    subTitle: '',
    content: '',
    summary: '',
    coverImage: '',
    articleType: 1,
    category: '',
    tags: '',
    author: '',
    source: '',
    isActive: true,
    isHot: false,
    isTop: false,
    sortOrder: 0
  };
}

type RuleKey = Extract<keyof Model, 'title' | 'content'>;

const rules: Record<RuleKey, App.Global.FormRule> = {
  title: defaultRequiredRule,
  content: defaultRequiredRule
};

const submitLoading = ref(false);

function handleInitModel() {
  model.value = createDefaultModel();

  if (props.operateType === 'edit' && props.rowData) {
    const row = jsonClone(props.rowData);
    Object.assign(model.value, {
      title: row.title || '',
      subTitle: row.subTitle || '',
      content: row.content || '',
      summary: row.summary || '',
      coverImage: row.coverImage || '',
      articleType: row.articleType,
      category: row.category || '',
      tags: row.tags || '',
      author: row.author || '',
      source: row.source || '',
      isActive: row.isActive,
      isHot: row.isHot,
      isTop: row.isTop,
      sortOrder: row.sortOrder
    });
  }
}

function closeDrawer() {
  visible.value = false;
}

function buildPayload(): Partial<ArticleDTO> {
  return {
    title: model.value.title,
    subTitle: model.value.subTitle || null,
    content: model.value.content,
    summary: model.value.summary || null,
    coverImage: model.value.coverImage || null,
    articleType: model.value.articleType,
    category: model.value.category || null,
    tags: model.value.tags || null,
    author: model.value.author || null,
    source: model.value.source || null,
    isActive: model.value.isActive,
    isHot: model.value.isHot,
    isTop: model.value.isTop,
    sortOrder: model.value.sortOrder
  };
}

async function handleSubmit() {
  await validate();

  submitLoading.value = true;
  try {
    const payload = buildPayload();
    if (props.operateType === 'add') {
      const { error } = await fetchCreateArticle(payload);
      if (!error) {
        window.$message?.success('文章创建成功');
        closeDrawer();
        emit('submitted');
      }
    } else if (props.operateType === 'edit' && props.rowData) {
      const { error } = await fetchUpdateArticle(props.rowData.articleId, payload);
      if (!error) {
        window.$message?.success('文章更新成功');
        closeDrawer();
        emit('submitted');
      }
    }
  } finally {
    submitLoading.value = false;
  }
}

watch(visible, () => {
  if (visible.value) {
    handleInitModel();
    restoreValidation();
  }
});
</script>

<template>
  <NDrawer v-model:show="visible" display-directive="show" :width="560">
    <NDrawerContent :title="title" :native-scrollbar="false" closable>
      <NForm ref="formRef" :model="model" :rules="rules" label-placement="left" :label-width="90">
        <NFormItem label="标题" path="title">
          <NInput v-model:value="model.title" placeholder="请输入文章标题" />
        </NFormItem>
        <NFormItem label="副标题" path="subTitle">
          <NInput v-model:value="model.subTitle" placeholder="请输入副标题" />
        </NFormItem>
        <NFormItem label="内容" path="content">
          <NInput v-model:value="model.content" type="textarea" placeholder="请输入文章内容" :rows="6" />
        </NFormItem>
        <NFormItem label="摘要" path="summary">
          <NInput v-model:value="model.summary" type="textarea" placeholder="请输入文章摘要" :rows="3" />
        </NFormItem>
        <NFormItem label="封面图片" path="coverImage">
          <NInput v-model:value="model.coverImage" placeholder="请输入封面图片URL" />
        </NFormItem>
        <NFormItem label="类型" path="articleType">
          <NSelect v-model:value="model.articleType" :options="articleTypeOptions" placeholder="请选择类型" />
        </NFormItem>
        <NFormItem label="分类" path="category">
          <NInput v-model:value="model.category" placeholder="请输入分类" />
        </NFormItem>
        <NFormItem label="标签" path="tags">
          <NInput v-model:value="model.tags" placeholder="标签，逗号分隔" />
        </NFormItem>
        <NFormItem label="作者" path="author">
          <NInput v-model:value="model.author" placeholder="请输入作者" />
        </NFormItem>
        <NFormItem label="来源" path="source">
          <NInput v-model:value="model.source" placeholder="请输入来源" />
        </NFormItem>
        <NFormItem label="上架" path="isActive">
          <NSwitch v-model:value="model.isActive" />
        </NFormItem>
        <NFormItem label="热门" path="isHot">
          <NSwitch v-model:value="model.isHot" />
        </NFormItem>
        <NFormItem label="置顶" path="isTop">
          <NSwitch v-model:value="model.isTop" />
        </NFormItem>
        <NFormItem label="排序" path="sortOrder">
          <NInputNumber v-model:value="model.sortOrder" :min="0" placeholder="数值越小越靠前" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace :size="16">
          <NButton @click="closeDrawer">取消</NButton>
          <NButton type="primary" :loading="submitLoading" @click="handleSubmit">确认</NButton>
        </NSpace>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped></style>
